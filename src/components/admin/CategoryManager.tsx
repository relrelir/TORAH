import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { useCategories, Category } from '@/hooks/useCategories';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/hooks/use-toast';

const CategoryManager: React.FC = () => {
  const { categories, loading, fetchCategories } = useCategories();
  const { toast } = useToast();
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [newCategory, setNewCategory] = useState({ name: '', description: '' });
  const [editCategory, setEditCategory] = useState({ name: '', description: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateFilesConstraint = async (categoryName: string) => {
    try {
      const { data: allCategories } = await supabase.from('categories').select('name');
      if (allCategories) {
        const categoryNames = allCategories.map(cat => cat.name);
        if (!categoryNames.includes(categoryName)) {
          categoryNames.push(categoryName);
        }
        const constraintArray = categoryNames.map(name => `'${name}'::character varying`).join(', ');
        await supabase.rpc('execute_sql', {
          sql: `ALTER TABLE files DROP CONSTRAINT IF EXISTS files_category_check; ALTER TABLE files ADD CONSTRAINT files_category_check CHECK (category::text = ANY (ARRAY[${constraintArray}]::text[]))`
        });
      }
    } catch (error) {
      console.warn('Failed to update files constraint:', error);
    }
  };

  const handleAddCategory = async () => {
    if (!newCategory.name.trim()) {
      toast({ title: 'שגיאה', description: 'שם הקטגוריה נדרש', variant: 'destructive' });
      return;
    }

    setIsSubmitting(true);
    try {
      const slug = newCategory.name.toLowerCase().replace(/\s+/g, '-');
      const { error } = await supabase
        .from('categories')
        .insert({
          name: newCategory.name,
          slug,
          description: newCategory.description || null,
          is_active: true
        });

      if (error) throw error;

      await updateFilesConstraint(newCategory.name);

      toast({ title: 'הצלחה', description: 'הקטגוריה נוספה בהצלחה' });
      setNewCategory({ name: '', description: '' });
      setIsAddDialogOpen(false);
      fetchCategories();
    } catch (error: any) {
      toast({ title: 'שגיאה', description: error.message, variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditCategory = async () => {
    if (!editingCategory || !editCategory.name.trim()) {
      toast({ title: 'שגיאה', description: 'שם הקטגוריה נדרש', variant: 'destructive' });
      return;
    }

    setIsSubmitting(true);
    try {
      const slug = editCategory.name.toLowerCase().replace(/\s+/g, '-');
      const { error } = await supabase
        .from('categories')
        .update({
          name: editCategory.name,
          slug,
          description: editCategory.description || null
        })
        .eq('id', editingCategory.id);

      if (error) throw error;

      await updateFilesConstraint(editCategory.name);

      toast({ title: 'הצלחה', description: 'הקטגוריה עודכנה בהצלחה' });
      setIsEditDialogOpen(false);
      setEditingCategory(null);
      fetchCategories();
    } catch (error: any) {
      toast({ title: 'שגיאה', description: error.message, variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteCategory = async (category: Category) => {
    if (!confirm(`האם אתה בטוח שברצונך למחוק את הקטגוריה "${category.name}"?`)) {
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await supabase
        .from('categories')
        .delete()
        .eq('id', category.id);

      if (error) throw error;

      toast({ title: 'הצלחה', description: 'הקטגוריה נמחקה בהצלחה' });
      fetchCategories();
    } catch (error: any) {
      toast({ title: 'שגיאה', description: error.message, variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const openEditDialog = (category: Category) => {
    setEditingCategory(category);
    setEditCategory({ name: category.name, description: category.description || '' });
    setIsEditDialogOpen(true);
  };

  if (loading) {
    return <div className="text-center py-8">טוען קטגוריות...</div>;
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>ניהול קטגוריות</CardTitle>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="ml-2 h-4 w-4" />
                הוסף קטגוריה
              </Button>
            </DialogTrigger>
            <DialogContent aria-describedby="add-category-description">
              <DialogHeader>
                <DialogTitle>הוספת קטגוריה חדשה</DialogTitle>
                <DialogDescription id="add-category-description">
                  הוסף קטגוריה חדשה למערכת
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name">שם הקטגוריה</Label>
                  <Input
                    id="name"
                    value={newCategory.name}
                    onChange={(e) => setNewCategory(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="הכנס שם קטגוריה"
                  />
                </div>
                <div>
                  <Label htmlFor="description">תיאור (אופציונלי)</Label>
                  <Textarea
                    id="description"
                    value={newCategory.description}
                    onChange={(e) => setNewCategory(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="הכנס תיאור קטגוריה"
                  />
                </div>
                <div className="flex justify-end space-x-2 space-x-reverse">
                  <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>ביטול</Button>
                  <Button onClick={handleAddCategory} disabled={isSubmitting}>
                    {isSubmitting ? 'שומר...' : 'אישור'}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-right">שם</TableHead>
              <TableHead className="text-right">תיאור</TableHead>
              <TableHead className="text-right">סטטוס</TableHead>
              <TableHead className="text-right">פעולות</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {categories.map((category) => (
              <TableRow key={category.id}>
                <TableCell className="text-right">{category.name}</TableCell>
                <TableCell className="text-right">{category.description || '-'}</TableCell>
                <TableCell className="text-right">
                  <span className={`px-2 py-1 rounded text-xs ${
                    category.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {category.is_active ? 'פעיל' : 'לא פעיל'}
                  </span>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex space-x-2 space-x-reverse">
                    <Button size="sm" variant="outline" onClick={() => openEditDialog(category)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="destructive" onClick={() => handleDeleteCategory(category)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent aria-describedby="edit-category-description">
            <DialogHeader>
              <DialogTitle>עריכת קטגוריה</DialogTitle>
              <DialogDescription id="edit-category-description">
                ערוך את פרטי הקטגוריה
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="edit-name">שם הקטגוריה</Label>
                <Input
                  id="edit-name"
                  value={editCategory.name}
                  onChange={(e) => setEditCategory(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="הכנס שם קטגוריה"
                />
              </div>
              <div>
                <Label htmlFor="edit-description">תיאור (אופציונלי)</Label>
                <Textarea
                  id="edit-description"
                  value={editCategory.description}
                  onChange={(e) => setEditCategory(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="הכנס תיאור קטגוריה"
                />
              </div>
              <div className="flex justify-end space-x-2 space-x-reverse">
                <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>ביטול</Button>
                <Button onClick={handleEditCategory} disabled={isSubmitting}>
                  {isSubmitting ? 'שומר...' : 'אישור'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
};

export default CategoryManager;