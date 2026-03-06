import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { SIDEBAR_SECTIONS } from '../../constants/sidebar.constants';
import { SidebarSection } from '../../models/sidebar.model';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLinkActive, RouterLink],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
})
export class SidebarComponent {
  sections: SidebarSection[] = SIDEBAR_SECTIONS;
   isExact(link: string) {
    return link === '/';
  }
}
