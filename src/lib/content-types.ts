export interface ProductRecord {
  id: number;
  name: string;
  price: number;
  old_price?: number | null;
  category: string;
  group_type: 'mine' | 'bracelets' | 'others';
  description: string;
  image_url: string;
  visible: boolean;
  in_stock?: boolean;
  sort_order?: number | null;
  marketing?: string;
  usage_text?: string;
  composition?: string;
  benefits?: string[];
  volumes?: { label: string; price: number }[] | null;
  colors?: { label: string; image: string; composition?: string }[] | null;
}

export interface BlogPostRecord {
  id: number;
  title: string;
  hook_text?: string;
  content: string;
  category: string;
  images?: string[];
  visible: boolean;
  sort_order?: number | null;
  created_at?: string;
}

export interface PromoBannerRecord {
  id: number;
  enabled: boolean;
  title: string;
  description: string;
  link_url: string;
  link_label: string;
  preset_id: string | null;
}
