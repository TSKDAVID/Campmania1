import type {Route} from './+types/api.lang';
import {langCookieHeader, type Lang} from '~/lib/i18n';

export async function action({request}: Route.ActionArgs) {
  const formData = await request.formData();
  const lang = formData.get('lang') as Lang;
  const referer = request.headers.get('Referer') ?? '/';

  if (lang === 'ka' || lang === 'en') {
    return new Response(null, {
      status: 303,
      headers: {
        Location: referer,
        'Set-Cookie': langCookieHeader(lang),
      },
    });
  }

  return new Response(null, {status: 303, headers: {Location: referer}});
}
