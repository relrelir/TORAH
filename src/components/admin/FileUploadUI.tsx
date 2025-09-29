import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import ChapterInput from './ChapterInput';

interface Chapter {
  name: string;
  page: number;
}

interface FileUploadUIProps {
  file: File | null;
  coverImage: File | null;
  fileName: string;
  fileDescription: string;
  category: string;
  chapters: Chapter[];
  uploading: boolean;
  progress: number;
  processingStatus: string;
  categories: string[];
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onCoverImageChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onFileNameChange: (value: string) => void;
  onFileDescriptionChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onChaptersChange: (chapters: Chapter[]) => void;
  onUpload: () => void;
}

const FileUploadUI: React.FC<FileUploadUIProps> = ({
  file, coverImage, fileName, fileDescription, category, chapters,
  uploading, progress, processingStatus, categories,
  onFileChange, onCoverImageChange, onFileNameChange, onFileDescriptionChange,
  onCategoryChange, onChaptersChange, onUpload
}) => {
  return (
    <div dir="rtl">
      <Card className="elegant-card">
        <CardHeader>
          <CardTitle className="text-right text-foreground">העלאת קובץ חדש</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-right">
            <Label htmlFor="file" className="text-right block mb-2 text-foreground">קובץ PDF</Label>
            <Input
              id="file"
              type="file"
              accept=".pdf"
              onChange={onFileChange}
              className="text-right"
            />
          </div>
          
          <div className="text-right">
            <Label htmlFor="coverImage" className="text-right block mb-2 text-foreground">תמונת עטיפה</Label>
            <Input
              id="coverImage"
              type="file"
              accept="image/*"
              onChange={onCoverImageChange}
              className="text-right"
            />
            {coverImage && (
              <p className="text-sm text-muted-foreground mt-1">נבחר: {coverImage.name}</p>
            )}
          </div>
          
          <div className="text-right">
            <Label htmlFor="fileName" className="text-right block mb-2 text-foreground">שם הקובץ</Label>
            <Input
              id="fileName"
              value={fileName}
              onChange={(e) => onFileNameChange(e.target.value)}
              placeholder="הזן שם קובץ"
              className="text-right"
            />
          </div>