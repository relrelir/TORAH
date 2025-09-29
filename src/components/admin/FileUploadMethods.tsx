  const extractPDFPages = async (file: File, fileId: number) => {
    try {
      setProcessingStatus('מפרק עמודים...');
      setProgress(10);
      
      const arrayBuffer = await file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer);
      const pageCount = pdfDoc.getPageCount();
      
      setProgress(20);
      
      const validChapters = chapters.filter(ch => ch.name.trim() && ch.page > 0);
      const pages = [];
      
      for (let i = 0; i < pageCount; i++) {
        const pageNumber = i + 1;
        setProcessingStatus(`מעבד עמוד ${pageNumber} מתוך ${pageCount}...`);
        setProgress(20 + (i / pageCount) * 60);
        
        const newPdf = await PDFDocument.create();
        const [copiedPage] = await newPdf.copyPages(pdfDoc, [i]);
        newPdf.addPage(copiedPage);
        
        const pdfBytes = await newPdf.save();
        const pageBlob = new Blob([pdfBytes], { type: 'application/pdf' });
        
        const pagePath = `${fileId}/page-${pageNumber}.pdf`;
        
        const { error: uploadError } = await supabase.storage
          .from('pdfs')
          .upload(pagePath, pageBlob, {
            upsert: true
          });
          
        if (uploadError) {
          console.error(`Error uploading page ${pageNumber}:`, uploadError);
          continue;
        }
        
        const { data: { publicUrl } } = supabase.storage
          .from('pdfs')
          .getPublicUrl(pagePath);
        
        const chapterForPage = validChapters.find(ch => ch.page === pageNumber);
        
        pages.push({
          file_id: fileId,
          page_number: pageNumber,
          chapter_name: chapterForPage ? chapterForPage.name : `עמוד ${pageNumber}`,
          url: publicUrl
        });
      }
      
      setProgress(85);
      setProcessingStatus('שומר עמודים במסד הנתונים...');
      
      if (pages.length > 0) {
        const { error } = await supabase
          .from('pages')
          .insert(pages);
          
        if (error) {
          console.error('Error inserting pages:', error);
          throw error;
        }
      }
      
      setProgress(100);
      return { success: true, pageCount: pages.length, totalPages: pageCount };
    } catch (error) {
      console.error('Error extracting PDF pages:', error);
      throw error;
    }
  };