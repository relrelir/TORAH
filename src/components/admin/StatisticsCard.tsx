import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/lib/supabase';
import { Calendar, Eye, FileText, TrendingUp } from 'lucide-react';

interface ViewStats {
  file_id: string;
  file_name: string;
  total_views: number;
}

const StatisticsCard: React.FC = () => {
  const [stats, setStats] = useState<ViewStats[]>([]);
  const [timeFilter, setTimeFilter] = useState('all');
  const [totalViews, setTotalViews] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStatistics();
  }, [timeFilter]);

  const getDateFilter = () => {
    const now = new Date();
    switch (timeFilter) {
      case 'today':
        return new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
      case '7days':
        return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
      case '30days':
        return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();
      case '1year':
        return new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000).toISOString();
      default:
        return null;
    }
  };

  const fetchStatistics = async () => {
    setLoading(true);
    try {
      // Check if file_views table exists
      let query = supabase
        .from('file_views')
        .select(`
          file_id,
          view_date,
          files!inner(name)
        `);

      const dateFilter = getDateFilter();
      if (dateFilter) {
        query = query.gte('view_date', dateFilter);
      }

      const { data, error } = await query;
      
      if (error) {
        // If table doesn't exist, show empty stats
        if (error.code === 'PGRST116' || error.message.includes('does not exist')) {
          setStats([]);
          setTotalViews(0);
          return;
        }
        throw error;
      }

      // Group by file and count views
      const fileStats = new Map<string, ViewStats>();
      let total = 0;

      data?.forEach((record: any) => {
        const fileId = record.file_id;
        const fileName = record.files.name;
        total += 1;

        if (fileStats.has(fileId)) {
          const existing = fileStats.get(fileId)!;
          existing.total_views += 1;
        } else {
          fileStats.set(fileId, {
            file_id: fileId,
            file_name: fileName,
            total_views: 1
          });
        }
      });

      setStats(Array.from(fileStats.values()).sort((a, b) => b.total_views - a.total_views));
      setTotalViews(total);
    } catch (error) {
      // Silently handle errors and show empty stats
      setStats([]);
      setTotalViews(0);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            סטטיסטיקות צפיות
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">טוען נתונים...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            סטטיסטיקות צפיות
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-6">
            <Select value={timeFilter} onValueChange={setTimeFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="בחר טווח זמן" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">כל הזמנים</SelectItem>
                <SelectItem value="today">היום</SelectItem>
                <SelectItem value="7days">7 ימים אחרונים</SelectItem>
                <SelectItem value="30days">30 ימים אחרונים</SelectItem>
                <SelectItem value="1year">שנה אחרונה</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <Eye className="h-4 w-4 text-blue-500" />
                  <span className="text-sm text-muted-foreground">סה"כ צפיות</span>
                </div>
                <div className="text-2xl font-bold">{totalViews}</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-green-500" />
                  <span className="text-sm text-muted-foreground">קבצים פעילים</span>
                </div>
                <div className="text-2xl font-bold">{stats.length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-purple-500" />
                  <span className="text-sm text-muted-foreground">ממוצע לקובץ</span>
                </div>
                <div className="text-2xl font-bold">
                  {stats.length > 0 ? Math.round(totalViews / stats.length) : 0}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-2">
            <h3 className="text-lg font-semibold">פירוט לפי קבצים</h3>
            {stats.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                אין נתוני צפיות זמינים
              </div>
            ) : (
              <div className="space-y-2">
                {stats.map((stat) => (
                  <div key={stat.file_id} className="flex justify-between items-center p-3 bg-muted rounded-lg">
                    <span className="font-medium">{stat.file_name}</span>
                    <div className="flex items-center gap-4">
                      <span className="text-sm text-muted-foreground">
                        {stat.total_views} צפיות
                      </span>
                      <div className="w-24 bg-background rounded-full h-2">
                        <div 
                          className="bg-primary h-2 rounded-full" 
                          style={{ 
                            width: `${totalViews > 0 ? (stat.total_views / totalViews) * 100 : 0}%` 
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default StatisticsCard;