import { Field, Input, pillClasses, Textarea } from '@suffa/ui';
import { useTranslations } from 'next-intl';
import { boxClass } from './contact-box';

// "Send feedback" of the approved prototype's Help page. The API has no endpoint for
// feedback yet, so the form is shown switched off, with a line saying so; nothing is sent
// and nothing is stored in the browser.
// TODO(lead): an API endpoint for feedback. When it exists, make this a client form that
// posts to it, and hide the name field for signed-in students, as the prototype does.

export function FeedbackForm() {
  const t = useTranslations('site.help.feedback');
  return (
    <form aria-labelledby="feedback-title" aria-describedby="feedback-off" className={boxClass}>
      <h3 id="feedback-title" className="font-display text-lg leading-[1.15] font-bold">
        {t('title')}
      </h3>
      <p id="feedback-off" className="mt-1.5 text-[15px] text-muted">
        {t('unavailable')}
      </p>
      <fieldset disabled className="mt-4 grid gap-4">
        <Field id="feedback-name" label={t('name')}>
          <Input id="feedback-name" name="name" autoComplete="name" />
        </Field>
        <Field id="feedback-message" label={t('message')}>
          <Textarea
            id="feedback-message"
            name="message"
            placeholder={t('placeholder')}
            className="min-h-[120px] resize-y"
          />
        </Field>
        <button
          type="submit"
          className={pillClasses({ variant: 'outline', className: 'mt-1 w-full' })}
        >
          {t('send')}
        </button>
      </fieldset>
    </form>
  );
}
