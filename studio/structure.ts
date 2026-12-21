import type { StructureResolver } from 'sanity/structure';
import type { Template } from 'sanity';

// Studio navigation: one list per language, plus all pages sorted by page key so the
// English and Dutch versions of a page sit next to each other.
const languages = [
  { id: 'en', title: 'English' },
  { id: 'nl', title: 'Nederlands' },
] as const;

export const pageTemplates: Template[] = languages.map(({ id, title }) => ({
  id: `page-${id}`,
  title: `Page (${title})`,
  schemaType: 'page',
  value: { locale: id },
}));

const byPageKey = [{ field: 'pageKey', direction: 'asc' as const }];

export const structure: StructureResolver = (S) =>
  S.list()
    .title('Content')
    .items([
      S.listItem()
        .id('site-settings')
        .title('Site settings')
        .schemaType('siteSettings')
        .child(S.document().schemaType('siteSettings').documentId('siteSettings').title('Site settings')),
      S.divider(),
      ...languages.map(({ id, title }) =>
        S.listItem()
          .id(`pages-${id}`)
          .title(title)
          .schemaType('page')
          .child(
            S.documentTypeList('page')
              .id(`pages-${id}`)
              .title(title)
              .filter('_type == "page" && locale == $locale')
              .params({ locale: id })
              .defaultOrdering(byPageKey)
              .initialValueTemplates([S.initialValueTemplateItem(`page-${id}`)]),
          ),
      ),
      S.divider(),
      S.listItem()
        .id('pages-all')
        .title('All pages')
        .schemaType('page')
        .child(
          S.documentTypeList('page')
            .id('pages-all')
            .title('All pages, by page key')
            .filter('_type == "page"')
            .defaultOrdering([...byPageKey, { field: 'locale', direction: 'asc' }])
            .initialValueTemplates(languages.map(({ id }) => S.initialValueTemplateItem(`page-${id}`))),
        ),
    ]);
