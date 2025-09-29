  const handleUpload = async () => {
    if (!file || !fileName || !category) {
      toast({ title: 'שגיאה', description: 'יש למלא את כל השדות הנדרשים' });
      return;
    }

    setUploading(true);
    setProgress(0);
    setProcessingStatus('מעלה קובץ...');
    
    try {
      // Upload cover image first if exists
      const coverImageUrl = await uploadCoverImage();
      
      const fileExt = file.name.split('.').pop();
      const filePath = `${Date.now()}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage
        .from('pdfs')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('pdfs')
        .getPublicUrl(filePath);

      const validChapters = chapters.filter(ch => ch.name.trim() && ch.page > 0);
      
      const { data: fileData, error: dbError } = await supabase
        .from('files')
        .insert({
          name: fileName,
          description: fileDescription,
          file_path: filePath,
          url: publicUrl,
          category,
          chapters: validChapters.length > 0 ? JSON.stringify(validChapters) : null,
          cover_image_url: coverImageUrl,
          is_active: true
        })
        .select('id')
        .single();

      if (dbError) throw dbError;

      if (file.type === 'application/pdf') {
        try {
          const result = await extractPDFPages(file, fileData.id);
          toast({ 
            title: 'הצלחה', 
            description: `הקובץ הועלה ו-${result.pageCount} עמודים נוצרו מתוך ${result.totalPages} עמודים` 
          });
        } catch (pageError) {
          console.error('Page processing failed:', pageError);
          toast({ 
            title: 'הצלחה חלקית', 
            description: 'הקובץ הועלה אך עיבוד העמודים נכשל' 
          });
        }
      } else {
        toast({ title: 'הצלחה', description: 'הקובץ הועלה בהצלחה' });
      }
      
      setFile(null);
      setCoverImage(null);
      setFileName('');
      setFileDescription('');
      setCategory('');
      setChapters([]);
      setProgress(0);
      setProcessingStatus('');
      
    } catch (error) {
      console.error('Upload error:', error);
      toast({ title: 'שגיאה', description: 'שגיאה בהעלאת הקובץ' });
    } finally {
      setUploading(false);
    }
  };