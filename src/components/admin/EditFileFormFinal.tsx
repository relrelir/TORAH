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

          <div className="space-y-4">
            <div>
              <Label htmlFor="pdf-file" className="hebrew-label">החלף קובץ PDF</Label>
              <Input
                id="pdf-file"
                type="file"
                accept=".pdf"
                onChange={(e) => setPdfFile(e.target.files?.[0] || null)}
                className="hebrew-input"
              />
              {pdfFile && (
                <p className="text-sm text-amber-600 mt-1 hebrew-text">
                  ⚠️ קובץ חדש יחליף את הקובץ הקיים
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="cover-image" className="hebrew-label">תמונת עטיפה</Label>
              <Input
                id="cover-image"
                type="file"
                accept="image/*"
                onChange={(e) => setCoverImage(e.target.files?.[0] || null)}
                className="hebrew-input"
              />
              {file.cover_image_url && (
                <div className="mt-2">
                  <img 
                    src={file.cover_image_url} 
                    alt="תמונת עטיפה נוכחית" 
                    className="w-20 h-20 object-cover rounded border"
                  />
                </div>
              )}
            </div>
          </div>