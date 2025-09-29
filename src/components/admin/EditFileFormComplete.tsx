  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      let updateData = {
        name: formData.name,
        description: formData.description,
        category: formData.category,
        is_active: formData.is_active
      };

      // Handle PDF file upload
      if (pdfFile) {
        const { filePath, publicUrl } = await handleFileUpload(pdfFile, 'files');
        updateData = {
          ...updateData,
          file_path: filePath,
          url: publicUrl
        };
      }

      // Handle cover image upload
      if (coverImage) {
        const { publicUrl: coverUrl } = await handleFileUpload(coverImage, 'covers');
        updateData = { ...updateData, cover_image_url: coverUrl };
      }

      await updateFileInDatabase(file.id, updateData, chapters);

      toast({
        title: 'הצלחה',
        description: 'הקובץ עודכן בהצלחה'
      });

      onUpdate();
      onClose();
    } catch (error) {
      console.error('Error updating file:', error);
      toast({
        title: 'שגיאה',
        description: 'שגיאה בעדכון הקובץ',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center justify-between hebrew-title">
          <span>עריכת קובץ - {file.name}</span>
          <Button variant="outline" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name" className="hebrew-label">שם הקובץ</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="hebrew-input"
                required
              />
            </div>
            <div>
              <Label htmlFor="category" className="hebrew-label">קטגוריה</Label>
              <Select value={formData.category} onValueChange={(value) => setFormData({...formData, category: value})}>
                <SelectTrigger className="hebrew-input">
                  <SelectValue placeholder="בחר קטגוריה" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.name}>{cat.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="description" className="hebrew-label">תיאור</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              className="hebrew-input"
              rows={3}
            />
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="is_active"
              checked={formData.is_active}
              onCheckedChange={(checked) => setFormData({...formData, is_active: checked})}
            />
            <Label htmlFor="is_active" className="hebrew-label">פעיל</Label>
          </div>