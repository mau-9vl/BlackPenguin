import { DOCUMENT } from '@angular/common';
import { Inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class SeoMetaService {
  private readonly publicPages: Record<string, { title: string; description: string }> = {
    '/': { title: 'Black Penguin | Turn your leads into booked meetings', description: 'Black Penguin is the AI sales team for real estate developers. Follow up with campaign leads, qualify buyers, and book meetings and property tours.' },
    '/legal/privacy': { title: 'Privacy Policy | Black Penguin AI', description: 'Learn how Black Penguin AI handles personal information, lead data and platform usage.' },
    '/legal/terms': { title: 'Terms and Conditions | Black Penguin AI', description: 'Review the terms governing use of the Black Penguin AI platform.' },
    '/legal/data-deletion': { title: 'User Data Deletion | Black Penguin AI', description: 'Request deletion of personal information handled by Black Penguin AI, including data received from connected Meta services.' },
  };
  constructor(private router: Router, private title: Title, private meta: Meta, @Inject(DOCUMENT) private document: Document) {}
  start(): void {
    this.apply(this.router.url.split('?')[0]);
    this.router.events.pipe(filter(event => event instanceof NavigationEnd)).subscribe(event => this.apply((event as NavigationEnd).urlAfterRedirects.split('?')[0]));
  }
  private apply(path: string): void {
    const page = this.publicPages[path];
    const canonical = this.document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (page) {
      this.title.setTitle(page.title); this.meta.updateTag({ name: 'description', content: page.description }); this.meta.updateTag({ name: 'robots', content: 'index,follow,max-image-preview:large' });
      if (canonical) canonical.href = `https://blackpenguin.ai${path === '/' ? '/' : path}`;
    } else {
      this.meta.updateTag({ name: 'robots', content: 'noindex,nofollow' });
      if (canonical) canonical.href = 'https://blackpenguin.ai/';
    }
  }
}
