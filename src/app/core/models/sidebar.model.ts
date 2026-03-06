export interface SidebarItem {
  label: string;
  icon: string;
  link: string;
}

export interface SidebarSection {
  title: string;
  items: SidebarItem[];
}