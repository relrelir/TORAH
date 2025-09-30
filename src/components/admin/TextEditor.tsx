import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { getFirestore, collection, getDocs, doc, updateDoc, orderBy, query } from 'firebase/firestore';
import { app } from '@/lib/firebase';
import { useToast } from '@/hooks/use-toast';

interface TextContent {
  id: string;
  page: string;
  content: string;
  title?: string;
}

const TextEditor: React.FC = () => {
  const [texts, setTexts] = useState<TextContent[]>([]);
  const [selectedText, setSelectedText] = useState<TextContent | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const { toast } = useToast();
  const db = getFirestore(app);

  useEffect(() => {
    fetchTexts();
  }, []);

  const fetchTexts = async () => {
    try {
      const textsCollection = collection(db, 'page_texts');
      const q = query(textsCollection, orderBy('page'));
      const querySnapshot = await getDocs(q);
      const data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as TextContent[];
      setTexts(data || []);
    } catch (error) {
      console.error('Error fetching texts:', error);
    }
  };

  const saveText = async () => {
    if (!selectedText) return;

    try {
      const textDoc = doc(db, 'page_texts', selectedText.id);
      await updateDoc(textDoc, {
        page: selectedText.page,
        content: selectedText.content,
        title: selectedText.title
      });

      toast({
        title: 'הצלחה',
        description: 'הטקסט נשמר בהצלחה',
      });

      setIsEditing(false);
      fetchTexts();
    } catch (error) {
      toast({
        title: 'שגיאה',
        description: 'שגיאה בשמירת הטקסט',
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>עריכת טקסטים</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-lg font-semibold mb-4">רשימת עמודים</h3>
              <div className="space-y-2">
                {texts.map((text) => (
                  <Button
                    key={text.id}
                    variant={selectedText?.id === text.id ? 'default' : 'outline'}
                    className="w-full justify-start"
                    onClick={() => {
                      setSelectedText(text);
                      setIsEditing(false);
                    }}
                  >
                    {text.page} - {text.title || 'ללא כותרת'}
                  </Button>
                ))}
              </div>
            </div>

            <div>
              {selectedText && (
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="title">כותרת</Label>
                    <Input
                      id="title"
                      value={selectedText.title || ''}
                      onChange={(e) => setSelectedText({
                        ...selectedText,
                        title: e.target.value
                      })}
                      disabled={!isEditing}
                    />
                  </div>
                  <div>
                    <Label htmlFor="content">תוכן</Label>
                    <Textarea
                      id="content"
                      value={selectedText.content}
                      onChange={(e) => setSelectedText({
                        ...selectedText,
                        content: e.target.value
                      })}
                      disabled={!isEditing}
                      rows={10}
                    />
                  </div>
                  <div className="flex gap-2">
                    {!isEditing ? (
                      <Button onClick={() => setIsEditing(true)}>
                        ערוך
                      </Button>
                    ) : (
                      <>
                        <Button onClick={saveText}>
                          שמור
                        </Button>
                        <Button 
                          variant="outline" 
                          onClick={() => setIsEditing(false)}
                        >
                          ביטול
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default TextEditor;