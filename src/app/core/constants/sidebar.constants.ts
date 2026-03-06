import { SidebarSection } from '../models/sidebar.model';

export const SIDEBAR_SECTIONS: SidebarSection[] = [
  {
    title: 'MAIN',
    items: [
      { label: 'Dashboard', icon: 'pi pi-th-large', link: '/' },
      { label: 'Rooms', icon: 'pi pi-map-marker', link: '/rooms' },
      { label: 'Alerts', icon: 'pi pi-bell', link: '/alerts'},
    ],
  },
  {
    title: 'ANALYTICS',
    items: [
      { label: 'Reports', icon: 'pi pi-file', link: '/reports' },
      { label: 'Sensors', icon: 'pi pi-align-left', link: '/sensors' },
    ],
  },
  {
    title: 'SYSTEM',
    items: [
      { label: 'Settings', icon: 'pi pi-cog', link: '/settings' },
    ],
  },
];