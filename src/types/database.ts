export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          username: string;
          password_hash: string;
          role: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          username: string;
          password_hash: string;
          role?: string;
        };
        Update: {
          username?: string;
          password_hash?: string;
          role?: string;
        };
      };
      files: {
        Row: {
          id: string;
          name: string;
          description?: string;
          category: string;
          file_path: string;
          url?: string;
          chapters?: any;
          created_at: string;
          is_active: boolean;
          sort_order?: number;
          cover_image_url?: string;
        };
        Insert: {
          name: string;
          description?: string;
          category: string;
          file_path: string;
          url?: string;
          chapters?: any;
          is_active?: boolean;
          sort_order?: number;
          cover_image_url?: string;
        };
        Update: {
          name?: string;
          description?: string;
          category?: string;
          file_path?: string;
          url?: string;
          chapters?: any;
          is_active?: boolean;
          sort_order?: number;
          cover_image_url?: string;
        };
      };
      pages: {
        Row: {
          id: string;
          file_id: string;
          page_number: number;
          content?: string;
          image_url?: string;
          chapter_name?: string;
          url?: string;
          created_at: string;
        };
        Insert: {
          file_id: string;
          page_number: number;
          content?: string;
          image_url?: string;
          chapter_name?: string;
          url?: string;
        };
        Update: {
          file_id?: string;
          page_number?: number;
          content?: string;
          image_url?: string;
          chapter_name?: string;
          url?: string;
        };
      };
      categories: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description?: string;
          is_active: boolean;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          name: string;
          slug: string;
          description?: string;
          is_active?: boolean;
          sort_order?: number;
        };
        Update: {
          name?: string;
          slug?: string;
          description?: string;
          is_active?: boolean;
          sort_order?: number;
        };
      };
      page_texts: {
        Row: {
          id: string;
          page: string;
          content: string;
          title?: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          page: string;
          content: string;
          title?: string;
        };
        Update: {
          page?: string;
          content?: string;
          title?: string;
        };
      };
      file_views: {
        Row: {
          id: string;
          file_id: string;
          view_date: string;
          view_count: number;
          created_at: string;
        };
        Insert: {
          file_id: string;
          view_date: string;
          view_count?: number;
        };
        Update: {
          view_count?: number;
        };
      };
      website_content: {
        Row: {
          id: string;
          page_slug: string;
          content_key: string;
          hebrew_content: string | null;
          updated_at: string;
        };
        Insert: {
          page_slug: string;
          content_key: string;
          hebrew_content?: string | null;
        };
        Update: {
          page_slug?: string;
          content_key?: string;
          hebrew_content?: string | null;
        };
      };
      site_texts: {
        Row: {
          id: string;
          key: string;
          lang: string;
          value: string;
          text_align?: 'left' | 'center' | 'right';
          font_size?: string;
          is_bold?: boolean;
          is_italic?: boolean;
          is_underline?: boolean;
          updated_at: string;
        };
        Insert: {
          key: string;
          lang: string;
          value: string;
          text_align?: 'left' | 'center' | 'right';
          font_size?: string;
          is_bold?: boolean;
          is_italic?: boolean;
          is_underline?: boolean;
        };
        Update: {
          key?: string;
          lang?: string;
          value?: string;
          text_align?: 'left' | 'center' | 'right';
          font_size?: string;
          is_bold?: boolean;
          is_italic?: boolean;
          is_underline?: boolean;
        };
      };
    };
  };
}