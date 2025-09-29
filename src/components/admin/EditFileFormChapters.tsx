          <div>
            <Label className="hebrew-label">ראשי פרקים</Label>
            <div className="space-y-3 mt-2">
              {chapters.map((chapter, index) => (
                <div key={index} className="flex gap-3 items-end">
                  <div className="flex-1">
                    <Input
                      value={chapter.name}
                      onChange={(e) => updateChapter(index, 'name', e.target.value)}
                      placeholder="שם הפרק"
                      className="hebrew-input"
                    />
                  </div>
                  <div className="w-20">
                    <Input
                      type="number"
                      min="1"
                      value={chapter.page}
                      onChange={(e) => updateChapter(index, 'page', parseInt(e.target.value) || 1)}
                      className="hebrew-input"
                    />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => removeChapter(index)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                onClick={addChapter}
                className="w-full"
              >
                <Plus className="h-4 w-4 ml-2" />
                הוסף פרק
              </Button>
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button type="submit" disabled={loading} className="flex-1">
              <Save className="h-4 w-4 ml-2" />
              {loading ? 'שומר...' : 'שמור שינויים'}
            </Button>
            <Button type="button" variant="outline" onClick={onClose}>
              ביטול
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default EditFileForm;