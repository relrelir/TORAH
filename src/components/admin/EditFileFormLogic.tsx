  const handleFileUpload = async (file: File, path: string) => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random()}.${fileExt}`;
    const filePath = `${path}/${fileName}`;
    
    const { error: uploadError } = await supabase.storage
      .from('pdfs')
      .upload(filePath, file);
      
    if (uploadError) throw uploadError;
    
    const { data: { publicUrl } } = supabase.storage
      .from('pdfs')
      .getPublicUrl(filePath);
      
    return { filePath, publicUrl };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      let updateData: any = {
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

      // Update chapters
      const validChapters = chapters.filter(chapter => 
        chapter.name.trim() !== '' && chapter.page > 0
      );

      const { error } = await supabase
        .from('files')
        .update({
          ...updateData,
          chapters: JSON.stringify(validChapters)
        })
        .eq('id', file.id);

      if (error) throw error;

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