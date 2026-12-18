import enAdmin from '../messages/en/admin.json';
import enAuth from '../messages/en/auth.json';
import enCommon from '../messages/en/common.json';
import enEmail from '../messages/en/email.json';
import enLearn from '../messages/en/learn.json';
import enMedia from '../messages/en/media.json';
import enMobile from '../messages/en/mobile.json';
import enSite from '../messages/en/site.json';
import mlAdmin from '../messages/ml/admin.json';
import mlAuth from '../messages/ml/auth.json';
import mlCommon from '../messages/ml/common.json';
import mlEmail from '../messages/ml/email.json';
import mlLearn from '../messages/ml/learn.json';
import mlMedia from '../messages/ml/media.json';
import mlMobile from '../messages/ml/mobile.json';
import mlSite from '../messages/ml/site.json';

/** UI languages (open question Q10, accepted 11 Dec 2026). Malayalam is the default. */
export const locales = ['ml', 'en'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'ml';

// One file per module per language (docs/22 section 10). To add a module's file,
// import it for every locale and spread it into both objects below.
const en = {
  ...enCommon,
  ...enSite,
  ...enAuth,
  ...enLearn,
  ...enAdmin,
  ...enMedia,
  ...enMobile,
  ...enEmail,
};

/** English is the reference shape: every locale must have exactly these keys. */
export type Messages = typeof en;

export const messages: Record<Locale, Messages> = {
  en,
  ml: {
    ...mlCommon,
    ...mlSite,
    ...mlAuth,
    ...mlLearn,
    ...mlAdmin,
    ...mlMedia,
    ...mlMobile,
    ...mlEmail,
  },
};
