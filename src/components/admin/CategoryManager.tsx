import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { useCategories, Category } from '@/hooks/useCategories';
import { getFirestore, collection, addDoc, updateDoc, deleteDoc, doc, query, where, getDocs, writeBatch } from 'firebase/firestore';
import { app } from '@/lib/firebase';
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
  const db = getFirestore(app);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  // TODO: Implement data integrity check with Firebase Cloud Functions
  // const updateFilesConstraint = async (categoryName: string) => {
  //   ...
  // };

  const handleAddCategory = async () => {
    const trimmedName = newCategory.name.trim();
    if (!trimmedName) {
      toast({ title: 'שגיאה', description: 'שם הקטגוריה נדרש', variant: 'destructive' });
      return;
    }

    setIsSubmitting(true);
    try {
      const slug = trimmedName.toLowerCase().replace(/\s+/g, '-');
      const categoriesCollection = collection(db, 'categories');
      await addDoc(categoriesCollection, {
        name: trimmedName,
        slug,
        description: newCategory.description || null,
        is_active: true
      });

      // await updateFilesConstraint(newCategory.name);

      toast({ title: 'הצלחה', description: 'הקטגוריה נוספה בהצלחה' });
      setNewCategory({ name: '', description: '' });
      setIsAddDialogOpen(false);
      await fetchCategories();
    } catch (error: any) {
      toast({ title: 'שגיאה', description: error.message, variant: 'destructive' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditCategory = async () => {
    const trimmedName = editCategory.name.trim();
    if (!editingCategory || !trimmedName) {
      toast({ title: 'שגיאה', description: 'שם הקטגוריה נדרש', variant: 'destructive' });
      return;
    }

    setIsSubmitting(true);
    try {
      const slug = trimmedName.toLowerCase().replace(/\s+/g, '-');
      const categoryDoc = doc(db, 'categories', editingCategory.id);
      await updateDoc(categoryDoc, {
        name: trimmedName,
        slug,
        description: editCategory.description || null
      });

      const oldCategoryName = editingCategory.name;
      const newCategoryName = editCategory.name;

      if (oldCategoryName !== newCategoryName) {
        const filesCollection = collection(db, 'files');
        const q = query(filesCollection, where('category', '==', oldCategoryName));
        const querySnapshot = await getDocs(q);
        const batch = writeBatch(db);
        querySnapshot.docs.forEach(doc => {
          batch.update(doc.ref, { category: newCategoryName });
        });
        await batch.commit();
      }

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
      const categoryDoc = doc(db, 'categories', category.id);
      await deleteDoc(categoryDoc);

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