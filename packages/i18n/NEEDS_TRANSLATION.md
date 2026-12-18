# Strings that need a Malayalam reviewer

Every key below is in `messages/ml/`, but its value is still the English text. Translate the value in the `ml` file and delete the line here. For religious terms, use the academic team's glossary in [docs/glossary.md](../../docs/glossary.md); never use a machine translation for them (the `i18n-strings` skill). Brand names (SUFFA) stay as they are.

Keep placeholders such as `{title}`, `{count}` and `{fields}` unchanged. Keep the ICU `plural` structure: translate only the text inside it. Keep tags such as `<em>…</em>` around the words they highlight (in `site.home.phone.greeting`, the name shown in green).

## messages/ml/common.json (42)

| Key                                             | English                                                                                                          |
| ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `common.meta.title`                             | SUFFA Online Dars                                                                                                |
| `common.meta.description`                       | Study the classical dars kitabs online with recognised asatid of Alathurpadi Dars, wherever you live.            |
| `common.notFound.title`                         | Page not found                                                                                                   |
| `common.notFound.body`                          | The link may be wrong, or the page has moved.                                                                    |
| `common.notFound.home`                          | Go to the home page                                                                                              |
| `common.devNotice.title`                        | Development preview                                                                                              |
| `common.devNotice.body`                         | Sample data, saved in this browser only. Sign-in accepts any 6-digit code, and nothing is sent to the SUFFA API. |
| `common.states.loading`                         | Loading…                                                                                                         |
| `common.states.loadError`                       | This could not be loaded.                                                                                        |
| `common.states.retry`                           | Try again                                                                                                        |
| `common.labels.track.men`                       | Men's track                                                                                                      |
| `common.labels.track.women`                     | Women's track                                                                                                    |
| `common.labels.audience.men`                    | Men                                                                                                              |
| `common.labels.audience.women`                  | Women                                                                                                            |
| `common.labels.audience.all`                    | Everyone                                                                                                         |
| `common.labels.gender.male`                     | Male                                                                                                             |
| `common.labels.gender.female`                   | Female                                                                                                           |
| `common.labels.enrolmentStatus.pending_payment` | Waiting for payment                                                                                              |
| `common.labels.enrolmentStatus.active`          | Active                                                                                                           |
| `common.labels.enrolmentStatus.completed`       | Completed                                                                                                        |
| `common.labels.enrolmentStatus.dropped`         | Left the course                                                                                                  |
| `common.labels.enrolmentStatus.suspended`       | Suspended                                                                                                        |
| `common.labels.enrolmentSource.paid`            | Paid                                                                                                             |
| `common.labels.enrolmentSource.scholarship`     | Scholarship                                                                                                      |
| `common.labels.enrolmentSource.manual`          | Added by admin                                                                                                   |
| `common.labels.enrolmentSource.free`            | Free course                                                                                                      |
| `common.labels.mediaType.video`                 | Video                                                                                                            |
| `common.labels.mediaType.audio`                 | Audio                                                                                                            |
| `common.labels.access.free`                     | Free                                                                                                             |
| `common.labels.access.enrolled`                 | For enrolled students                                                                                            |
| `common.labels.doubtStatus.open`                | Waiting for answer                                                                                               |
| `common.labels.doubtStatus.answered`            | Answered                                                                                                         |
| `common.labels.paymentMethod.upi`               | UPI                                                                                                              |
| `common.labels.paymentMethod.card`              | Card                                                                                                             |
| `common.labels.paymentMethod.netbanking`        | Net banking                                                                                                      |
| `common.labels.paymentMethod.wallet`            | Wallet                                                                                                           |
| `common.labels.paymentMethod.other`             | Other                                                                                                            |
| `common.labels.paymentStatus.captured`          | Paid                                                                                                             |
| `common.labels.paymentStatus.refunded`          | Refunded                                                                                                         |
| `common.labels.fee.free`                        | Free                                                                                                             |
| `common.labels.fee.toBeAnnounced`               | Fee to be announced                                                                                              |
| `common.labels.fee.from`                        | From {amount} for {months} months                                                                                |

## messages/ml/site.json (259)

## messages/ml/site.json (260)

| Key                                | English                                                                                                                                                                                                                              |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `site.skipToContent`               | Skip to content                                                                                                                                                                                                                      |
| `site.nav.label`                   | Main                                                                                                                                                                                                                                 |
| `site.nav.logo`                    | SUFFA Online Dars home                                                                                                                                                                                                               |
| `site.nav.courses`                 | Courses                                                                                                                                                                                                                              |
| `site.nav.timetable`               | Timetable                                                                                                                                                                                                                            |
| `site.nav.doubts`                  | Ask a doubt                                                                                                                                                                                                                          |
| `site.nav.fees`                    | Fees                                                                                                                                                                                                                                 |
| `site.nav.about`                   | About                                                                                                                                                                                                                                |
| `site.nav.help`                    | Help                                                                                                                                                                                                                                 |
| `site.nav.signIn`                  | Sign in                                                                                                                                                                                                                              |
| `site.nav.joinNow`                 | Join now                                                                                                                                                                                                                             |
| `site.nav.openMenu`                | Open menu                                                                                                                                                                                                                            |
| `site.nav.account.label`           | Your account                                                                                                                                                                                                                         |
| `site.nav.account.myClasses`       | My classes                                                                                                                                                                                                                           |
| `site.nav.account.askDoubt`        | Ask a doubt                                                                                                                                                                                                                          |
| `site.nav.account.profile`         | Account                                                                                                                                                                                                                              |
| `site.nav.account.signOut`         | Sign out                                                                                                                                                                                                                             |
| `site.nav.account.signingOut`      | Signing out…                                                                                                                                                                                                                         |
| `site.footer.about`                | Online dars by the Alathurpadi Dars Students Association (ADSA), Kerala.                                                                                                                                                             |
| `site.footer.learn`                | Learn                                                                                                                                                                                                                                |
| `site.footer.join`                 | Join                                                                                                                                                                                                                                 |
| `site.footer.suffa`                | SUFFA                                                                                                                                                                                                                                |
| `site.footer.courses`              | Courses                                                                                                                                                                                                                              |
| `site.footer.tahseen`              | Tahseen al-Qira’ah                                                                                                                                                                                                                   |
| `site.footer.qasas`                | Qasas al-Nabiyyin                                                                                                                                                                                                                    |
| `site.footer.timetable`            | Timetable                                                                                                                                                                                                                            |
| `site.footer.mens`                 | Men’s course                                                                                                                                                                                                                         |
| `site.footer.womens`               | Women’s course                                                                                                                                                                                                                       |
| `site.footer.fees`                 | Fees                                                                                                                                                                                                                                 |
| `site.footer.signIn`               | Sign in                                                                                                                                                                                                                              |
| `site.footer.aboutSuffa`           | About SUFFA                                                                                                                                                                                                                          |
| `site.footer.help`                 | Help and support                                                                                                                                                                                                                     |
| `site.footer.privacy`              | Privacy Policy                                                                                                                                                                                                                       |
| `site.footer.copy`                 | © SUFFA Online Dars · ADSA, Alathurpadi Dars                                                                                                                                                                                         |
| `site.footer.mainSite`             | alathurpadidars.in                                                                                                                                                                                                                   |
| `site.home.hero.admissions`        | Admissions open                                                                                                                                                                                                                      |
| `site.home.hero.batch`             | Batch 1448 · classes begin 1 Ramadan 1448                                                                                                                                                                                            |
| `site.home.hero.title`             | Study the classical dars kitabs, wherever you live                                                                                                                                                                                   |
| `site.home.hero.sub`               | Recorded and live classes taught by recognised asatid, from the Alathurpadi Dars Students Association in Kerala. Learn in Malayalam on your phone or computer.                                                                       |
| `site.home.hero.startFree`         | Start free                                                                                                                                                                                                                           |
| `site.home.hero.seeCourse`         | See the course                                                                                                                                                                                                                       |
| `site.home.hero.myClasses`         | Go to my classes                                                                                                                                                                                                                     |
| `site.home.hero.allCourses`        | All courses                                                                                                                                                                                                                          |
| `site.home.hero.daysLeft`          | {count, plural, one {day until classes begin} other {days until classes begin}}                                                                                                                                                      |
| `site.home.hero.begun`             | Begun                                                                                                                                                                                                                                |
| `site.home.hero.begunNote`         | classes have begun                                                                                                                                                                                                                   |
| `site.home.hero.subjects`          | subjects in one course                                                                                                                                                                                                               |
| `site.home.hero.freeCourses`       | courses free for life                                                                                                                                                                                                                |
| `site.home.phone.label`            | The SUFFA app on a phone                                                                                                                                                                                                             |
| `site.home.phone.date`             | 5 Rajab 1448 · Wed 16 Dec                                                                                                                                                                                                            |
| `site.home.phone.greeting`         | Assalamu alaikum, <em>Ahmed</em>                                                                                                                                                                                                     |
| `site.home.phone.lesson`           | Fiqh · Lesson 07                                                                                                                                                                                                                     |
| `site.home.phone.left`             | 14 min left                                                                                                                                                                                                                          |
| `site.home.phone.continue`         | Continue the class                                                                                                                                                                                                                   |
| `site.home.phone.tahseenMeta`      | Free · video                                                                                                                                                                                                                         |
| `site.home.phone.qasasMeta`        | Free · audio book                                                                                                                                                                                                                    |
| `site.home.phone.mens`             | Men’s course                                                                                                                                                                                                                         |
| `site.home.phone.mensMeta`         | 1 year · 4 subjects                                                                                                                                                                                                                  |
| `site.home.phone.womens`           | Women’s course                                                                                                                                                                                                                       |
| `site.home.phone.womensMeta`       | 2 years · private                                                                                                                                                                                                                    |
| `site.home.phone.replied`          | Ustad for Fiqh replied                                                                                                                                                                                                               |
| `site.home.phone.openChat`         | Tap to open the chat                                                                                                                                                                                                                 |
| `site.home.phone.done`             | Lesson 06 done                                                                                                                                                                                                                       |
| `site.home.phone.progress`         | Fiqh · 11 of 60 classes                                                                                                                                                                                                              |
| `site.home.subjects.fiqh.meta`     | Video class · Monday                                                                                                                                                                                                                 |
| `site.home.subjects.tasawwuf.meta` | Video class · Wednesday                                                                                                                                                                                                              |
| `site.home.subjects.tahseen.meta`  | Video · Saturday                                                                                                                                                                                                                     |
| `site.home.subjects.qasas.meta`    | Audio book · Friday                                                                                                                                                                                                                  |
| `site.home.free.pill`              | Free for everyone                                                                                                                                                                                                                    |
| `site.home.free.title`             | Two courses, free for life                                                                                                                                                                                                           |
| `site.home.free.lead`              | Watch the first three minutes as a guest. Sign in with your phone number to keep learning, at no cost.                                                                                                                               |
| `site.home.free.all`               | All courses                                                                                                                                                                                                                          |
| `site.home.free.tag`               | FREE                                                                                                                                                                                                                                 |
| `site.home.free.video`             | Video                                                                                                                                                                                                                                |
| `site.home.free.audioBook`         | Audio book                                                                                                                                                                                                                           |
| `site.home.free.tahseenAbout`      | Learn to read the Qur’an well, one short lesson at a time.                                                                                                                                                                           |
| `site.home.free.qasasAbout`        | Listen to the stories of the prophets, part by part.                                                                                                                                                                                 |
| `site.home.free.videoFree`         | Video lessons · free for life                                                                                                                                                                                                        |
| `site.home.free.audioFree`         | Audio parts · free for life                                                                                                                                                                                                          |
| `site.home.free.start`             | Start free                                                                                                                                                                                                                           |
| `site.home.course.pill`            | One course · one fee                                                                                                                                                                                                                 |
| `site.home.course.title`           | The full dars course                                                                                                                                                                                                                 |
| `site.home.course.lead`            | Choose the Men’s or the Women’s course. Every subject is included, with weekly recorded classes, live sessions and doubts answered by your ustad.                                                                                    |
| `site.home.course.mens`            | Men’s course                                                                                                                                                                                                                         |
| `site.home.course.mensDuration`    | 1 year                                                                                                                                                                                                                               |
| `site.home.course.womens`          | Women’s course                                                                                                                                                                                                                       |
| `site.home.course.womensDuration`  | 2 years · private to women students and staff                                                                                                                                                                                        |
| `site.home.course.batch`           | Batch 1448                                                                                                                                                                                                                           |
| `site.home.course.allSubjects`     | All 4 subjects included                                                                                                                                                                                                              |
| `site.home.course.classes`         | 120 classes                                                                                                                                                                                                                          |
| `site.home.course.oneFee`          | One fee                                                                                                                                                                                                                              |
| `site.home.steps.title`            | Join in four steps                                                                                                                                                                                                                   |
| `site.home.steps.lead`             | From your first free lesson to your first live class.                                                                                                                                                                                |
| `site.home.steps.watch.title`      | Watch free                                                                                                                                                                                                                           |
| `site.home.steps.watch.body`       | Start with Tahseen or Qasas, or a 3 minute preview of the course.                                                                                                                                                                    |
| `site.home.steps.signIn.title`     | Sign in                                                                                                                                                                                                                              |
| `site.home.steps.signIn.body`      | Get a code on WhatsApp, SMS or email. No password to remember.                                                                                                                                                                       |
| `site.home.steps.plan.title`       | Choose a plan                                                                                                                                                                                                                        |
| `site.home.steps.plan.body`        | Pick the Men’s or Women’s course and pay on this website.                                                                                                                                                                            |
| `site.home.steps.learn.title`      | Learn and ask                                                                                                                                                                                                                        |
| `site.home.steps.learn.body`       | Watch weekly classes, join live sessions and ask your ustad.                                                                                                                                                                         |
| `site.home.doubts.pill`            | Ask a doubt                                                                                                                                                                                                                          |
| `site.home.doubts.title`           | Chat with the ustad for each subject                                                                                                                                                                                                 |
| `site.home.doubts.lead`            | Four ustads, one for each subject. Choose the one who teaches the lesson and ask in a chat. The reply comes in the same chat, with a notification if you have moved on.                                                              |
| `site.home.doubts.type.title`      | Type your doubt                                                                                                                                                                                                                      |
| `site.home.doubts.type.body`       | Write your question and send it to the ustad for that subject.                                                                                                                                                                       |
| `site.home.doubts.speak.title`     | Speak to type                                                                                                                                                                                                                        |
| `site.home.doubts.speak.body`      | Say your question and see it written, then edit and send.                                                                                                                                                                            |
| `site.home.doubts.voice.title`     | Voice message                                                                                                                                                                                                                        |
| `site.home.doubts.voice.body`      | Record your question in your own voice.                                                                                                                                                                                              |
| `site.home.doubts.notify.title`    | Never miss a reply                                                                                                                                                                                                                   |
| `site.home.doubts.notify.body`     | A notification opens the chat as soon as your ustad replies.                                                                                                                                                                         |
| `site.home.doubts.action`          | Ask a doubt                                                                                                                                                                                                                          |
| `site.home.doubts.chatLabel`       | Example doubt chat                                                                                                                                                                                                                   |
| `site.home.doubts.question`        | When is the next class?                                                                                                                                                                                                              |
| `site.home.doubts.questionTime`    | 8:10 pm ✓                                                                                                                                                                                                                            |
| `site.home.doubts.reply`           | Sample reply. Your ustad’s real answer appears here.                                                                                                                                                                                 |
| `site.home.doubts.sampleReply`     | Sample reply                                                                                                                                                                                                                         |
| `site.home.doubts.replyTime`       | 8:11 pm                                                                                                                                                                                                                              |
| `site.home.doubts.voiceLength`     | 0:12                                                                                                                                                                                                                                 |
| `site.home.doubts.placeholder`     | Type your doubt                                                                                                                                                                                                                      |
| `site.home.fees.title`             | One fee covers the whole course                                                                                                                                                                                                      |
| `site.home.fees.lead`              | Pay every 3 or 6 months, or once for the full year. Payment is made safely on the SUFFA website.                                                                                                                                     |
| `site.home.fees.details`           | Fee details                                                                                                                                                                                                                          |
| `site.home.fees.plans.quarter`     | Every 3 months                                                                                                                                                                                                                       |
| `site.home.fees.plans.half`        | Every 6 months                                                                                                                                                                                                                       |
| `site.home.fees.plans.year`        | Full year                                                                                                                                                                                                                            |
| `site.home.fees.months`            | {count, plural, one {# month} other {# months}}                                                                                                                                                                                      |
| `site.home.fees.timesAYear`        | × {count} in a year                                                                                                                                                                                                                  |
| `site.home.fees.once`              | once                                                                                                                                                                                                                                 |
| `site.home.fees.save`              | Save {amount}                                                                                                                                                                                                                        |
| `site.home.fees.payAsYouGo`        | Pay as you go                                                                                                                                                                                                                        |
| `site.home.fees.best`              | Most chosen                                                                                                                                                                                                                          |
| `site.home.fees.features.subjects` | All 4 subjects                                                                                                                                                                                                                       |
| `site.home.fees.features.live`     | Live classes and doubts                                                                                                                                                                                                              |
| `site.home.fees.features.receipts` | Receipts in your account                                                                                                                                                                                                             |
| `site.home.fees.choose`            | Choose this plan                                                                                                                                                                                                                     |
| `site.home.fees.toBeAnnounced`     | Fee to be announced                                                                                                                                                                                                                  |
| `site.home.fees.sampleNote`        | Sample prices for this preview. SUFFA confirms the final fees.                                                                                                                                                                       |
| `site.home.fees.announcedNote`     | SUFFA announces the fees before the classes begin.                                                                                                                                                                                   |
| `site.home.schedule.title`         | A class every few days                                                                                                                                                                                                               |
| `site.home.schedule.lead`          | New recorded classes each week at 9:30 PM in India, 8:00 PM in the UAE. Times follow your own time zone in the app.                                                                                                                  |
| `site.home.schedule.full`          | Full timetable                                                                                                                                                                                                                       |
| `site.home.schedule.time`          | 9:30 PM IST                                                                                                                                                                                                                          |
| `site.home.schedule.noClass`       | No class                                                                                                                                                                                                                             |
| `site.home.schedule.note`          | Sample timetable. The real one comes from the academic team.                                                                                                                                                                         |
| `site.home.about.title`            | About SUFFA                                                                                                                                                                                                                          |
| `site.home.about.body`             | SUFFA Online Dars is run by the Alathurpadi Dars Students Association (ADSA), Alathurpadi Dars, Kerala. Students anywhere in the world can study classical dars kitabs with recorded and live classes.                               |
| `site.home.about.asatid.title`     | Recognised asatid                                                                                                                                                                                                                    |
| `site.home.about.asatid.body`      | Every class is taught by an approved ustad.                                                                                                                                                                                          |
| `site.home.about.anywhere.title`   | From anywhere                                                                                                                                                                                                                        |
| `site.home.about.anywhere.body`    | Study from Kerala, the Gulf or any country.                                                                                                                                                                                          |
| `site.home.about.women.title`      | Private women’s course                                                                                                                                                                                                               |
| `site.home.about.women.body`       | Seen only by women students and permitted staff.                                                                                                                                                                                     |
| `site.home.about.kitabs.title`     | Classical kitabs                                                                                                                                                                                                                     |
| `site.home.about.kitabs.body`      | Fiqh, Tasawwuf, Tahseen and Qasas.                                                                                                                                                                                                   |
| `site.home.faq.title`              | Questions                                                                                                                                                                                                                            |
| `site.home.faq.help`               | Help and support                                                                                                                                                                                                                     |
| `site.home.faq.free.q`             | Are there free courses?                                                                                                                                                                                                              |
| `site.home.faq.free.a`             | Yes. Tahseen al-Qiraâ€™ah, a video course, and Qasas al-Nabiyyin, an audiobook, are free. The Courses page shows what is published.                                                                                                  |
| `site.home.faq.fee.q`              | How do the course fees work?                                                                                                                                                                                                         |
| `site.home.faq.fee.a`              | The fee is per course, and the same whichever subjects you choose. Each plan pays for the months it names, counted from the first class day, or from the day you pay if classes have already started. The Fees page lists the plans. |
| `site.home.faq.pay.q`              | How do I pay?                                                                                                                                                                                                                        |
| `site.home.faq.pay.a`              | Fees are paid on this website once admissions open. Payment is not open yet.                                                                                                                                                         |
| `site.home.faq.women.q`            | Is the Women’s course private?                                                                                                                                                                                                       |
| `site.home.faq.women.a`            | Yes. Women’s course classes and doubts are visible only to women students and permitted staff.                                                                                                                                       |
| `site.home.faq.abroad.q`           | I live outside India. Can I join?                                                                                                                                                                                                    |
| `site.home.faq.abroad.a`           | Yes. The classes are recorded, so you can watch them online from any country.                                                                                                                                                        |
| `site.home.faq.doubt.q`            | How do I ask a doubt?                                                                                                                                                                                                                |
| `site.home.faq.doubt.a`            | Open Ask a doubt, choose the ustad for the subject and type, speak or record your question. The reply comes in the same chat.                                                                                                        |
| `site.home.app.title`              | Learn on the SUFFA app                                                                                                                                                                                                               |
| `site.home.app.body`               | Sign in with a code on WhatsApp, SMS or email. Your classes, progress and doubts stay in step on every device.                                                                                                                       |
| `site.home.app.playSmall`          | Get it on                                                                                                                                                                                                                            |
| `site.home.app.play`               | Google Play                                                                                                                                                                                                                          |
| `site.home.app.storeSmall`         | Download on the                                                                                                                                                                                                                      |
| `site.home.app.store`              | App Store                                                                                                                                                                                                                            |
| `site.home.app.playSoon`           | The Android app link is added when the app is released.                                                                                                                                                                              |
| `site.home.app.storeSoon`          | The iPhone app link is added when the app is released.                                                                                                                                                                               |
| `site.home.app.iconAlt`            | SUFFA app icon                                                                                                                                                                                                                       |
| `site.home.how.account.title`      | Create a free account                                                                                                                                                                                                                |
| `site.home.how.account.body`       | Sign in with a code on WhatsApp, SMS or email. No password to remember.                                                                                                                                                              |
| `site.home.how.free.title`         | Start with free classes                                                                                                                                                                                                              |
| `site.home.how.free.body`          | Free classes are open to everyone with an account.                                                                                                                                                                                   |
| `site.home.how.learn.title`        | Learn and ask                                                                                                                                                                                                                        |
| `site.home.how.learn.body`         | Watch the classes, read the notes and ask your doubts.                                                                                                                                                                               |
| `site.page.home`                   | Home                                                                                                                                                                                                                                 |
| `site.page.breadcrumb`             | Breadcrumb                                                                                                                                                                                                                           |
| `site.courses.title`               | Courses                                                                                                                                                                                                                              |
| `site.courses.description`         | Choose a course for your track. Free courses are open to everyone.                                                                                                                                                                   |
| `site.courses.loading`             | Loading courses…                                                                                                                                                                                                                     |
| `site.courses.loadError`           | Courses could not be loaded.                                                                                                                                                                                                         |
| `site.courses.empty`               | No courses are open yet.                                                                                                                                                                                                             |
| `site.courses.view`                | View course                                                                                                                                                                                                                          |
| `site.courses.viewLabel`           | View {title}                                                                                                                                                                                                                         |
| `site.courses.starts`              | Starts {date}                                                                                                                                                                                                                        |
| `site.courses.duration`            | Duration: {duration}                                                                                                                                                                                                                 |
| `site.courses.subjects`            | Subjects                                                                                                                                                                                                                             |
| `site.courses.audience`            | For                                                                                                                                                                                                                                  |
| `site.course.back`                 | All courses                                                                                                                                                                                                                          |
| `site.course.loading`              | Loading course…                                                                                                                                                                                                                      |
| `site.course.notFoundTitle`        | Course not found                                                                                                                                                                                                                     |
| `site.course.notFoundBody`         | The link may be wrong, or the course is no longer offered.                                                                                                                                                                           |
| `site.course.fee`                  | Fee                                                                                                                                                                                                                                  |
| `site.course.starts`               | Starts                                                                                                                                                                                                                               |
| `site.course.duration`             | Duration                                                                                                                                                                                                                             |
| `site.course.audience`             | For                                                                                                                                                                                                                                  |
| `site.course.notDecided`           | To be announced                                                                                                                                                                                                                      |
| `site.course.subjectsTitle`        | What you study                                                                                                                                                                                                                       |
| `site.course.applyTitle`           | Join this course                                                                                                                                                                                                                     |
| `site.course.applyFree`            | Join for free                                                                                                                                                                                                                        |
| `site.course.apply`                | Apply                                                                                                                                                                                                                                |
| `site.course.applying`             | Sending…                                                                                                                                                                                                                             |
| `site.course.signInToApply`        | Sign in to apply                                                                                                                                                                                                                     |
| `site.course.signInHint`           | A free account is enough. New here? Signing in creates one.                                                                                                                                                                          |
| `site.course.admissionsSoon`       | Admissions open soon.                                                                                                                                                                                                                |
| `site.course.joinedTitle`          | You have joined this course                                                                                                                                                                                                          |
| `site.course.joinedBody`           | Its classes are in My learning.                                                                                                                                                                                                      |
| `site.course.appliedTitle`         | Application received                                                                                                                                                                                                                 |
| `site.course.appliedBody`          | Payment opens when the fee is announced. We will let you know.                                                                                                                                                                       |
| `site.course.alreadyTitle`         | You are already in this course                                                                                                                                                                                                       |
| `site.course.wrongTrackTitle`      | This course is for another track                                                                                                                                                                                                     |
| `site.course.wrongTrackBody`       | Men's and women's classes are separate. Choose a course for your track.                                                                                                                                                              |
| `site.course.failedTitle`          | That did not work                                                                                                                                                                                                                    |
| `site.course.failedBody`           | Please try again in a moment.                                                                                                                                                                                                        |
| `site.course.openLearning`         | Open My learning                                                                                                                                                                                                                     |
| `site.freeClasses.title`           | Free classes                                                                                                                                                                                                                         |
| `site.freeClasses.description`     | Open to anyone with a free account. Sign in to watch.                                                                                                                                                                                |
| `site.freeClasses.loading`         | Loading free classes…                                                                                                                                                                                                                |
| `site.freeClasses.loadError`       | Free classes could not be loaded.                                                                                                                                                                                                    |
| `site.freeClasses.empty`           | No free classes are published yet.                                                                                                                                                                                                   |
| `site.freeClasses.published`       | Published {date}                                                                                                                                                                                                                     |
| `site.class.back`                  | Free classes                                                                                                                                                                                                                         |
| `site.class.loading`               | Loading class…                                                                                                                                                                                                                       |
| `site.class.notFoundTitle`         | Class not found                                                                                                                                                                                                                      |
| `site.class.notFoundBody`          | It may have been removed, or the link is wrong.                                                                                                                                                                                      |
| `site.class.signInToWatch`         | Sign in to watch                                                                                                                                                                                                                     |
| `site.class.signInMessage`         | Sign in with a free account to watch this class.                                                                                                                                                                                     |
| `site.class.enrolledMessage`       | This class is for students enrolled in its course.                                                                                                                                                                                   |
| `site.class.watch`                 | Watch now                                                                                                                                                                                                                            |
| `site.class.watchMessage`          | You are signed in. Open the class in My learning.                                                                                                                                                                                    |
| `site.class.soonMessage`           | Watching opens when sign-in is ready.                                                                                                                                                                                                |
| `site.class.subject`               | Subject                                                                                                                                                                                                                              |
| `site.help.title`                  | Help and support                                                                                                                                                                                                                     |
| `site.help.lead`                   | Answers to common questions, and how to reach the SUFFA team.                                                                                                                                                                        |
| `site.help.contact.title`          | Contact SUFFA                                                                                                                                                                                                                        |
| `site.help.contact.whatsApp`       | We reply on WhatsApp.                                                                                                                                                                                                                |
| `site.help.contact.whatsAppHours`  | We reply on WhatsApp during office hours: {hours}.                                                                                                                                                                                   |
| `site.help.contact.email`          | We reply by email.                                                                                                                                                                                                                   |
| `site.help.contact.emailHours`     | We reply by email during office hours: {hours}.                                                                                                                                                                                      |
| `site.help.contact.form`           | Send us a message with the form below. The SUFFA team reads every message.                                                                                                                                                           |
| `site.help.contact.formHours`      | Send us a message with the form below. The SUFFA team reads every message during office hours: {hours}.                                                                                                                              |
| `site.help.contact.pending`        | SUFFA will add its contact details here soon.                                                                                                                                                                                        |
| `site.help.contact.whatsAppButton` | Message on WhatsApp                                                                                                                                                                                                                  |
| `site.help.contact.newTab`         | (opens in a new tab)                                                                                                                                                                                                                 |
| `site.help.feedback.title`         | Send feedback                                                                                                                                                                                                                        |
| `site.help.feedback.unavailable`   | Sending feedback opens soon.                                                                                                                                                                                                         |
| `site.help.feedback.name`          | Your name (optional)                                                                                                                                                                                                                 |
| `site.help.feedback.message`       | Your message                                                                                                                                                                                                                         |
| `site.help.feedback.placeholder`   | Tell us what helps and what does not                                                                                                                                                                                                 |
| `site.help.feedback.send`          | Send                                                                                                                                                                                                                                 |

## messages/ml/auth.json (77)

| Key                                   | English                                                                                                       |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `auth.meta.title`                     | Sign in                                                                                                       |
| `auth.start.title`                    | Sign in or register                                                                                           |
| `auth.start.registerTitle`            | Create your free account                                                                                      |
| `auth.start.body`                     | We send you a 6-digit code. If you are new, your account is created when you sign in.                         |
| `auth.start.byPhone`                  | Phone                                                                                                         |
| `auth.start.byEmail`                  | Email                                                                                                         |
| `auth.start.methodLabel`              | Sign in with                                                                                                  |
| `auth.start.country`                  | Country code                                                                                                  |
| `auth.start.phone`                    | Mobile number                                                                                                 |
| `auth.start.phoneHint`                | Your WhatsApp number works best.                                                                              |
| `auth.start.email`                    | Email address                                                                                                 |
| `auth.start.sendWhatsApp`             | Send code on WhatsApp                                                                                         |
| `auth.start.sendSms`                  | Send code by SMS                                                                                              |
| `auth.start.sendEmail`                | Send code by email                                                                                            |
| `auth.start.sending`                  | Sending…                                                                                                      |
| `auth.start.google`                   | Continue with Google                                                                                          |
| `auth.start.googleSoon`               | Google sign-in is not available in this preview.                                                              |
| `auth.code.title`                     | Enter the code                                                                                                |
| `auth.code.body`                      | We sent a 6-digit code to {sentTo}.                                                                           |
| `auth.code.label`                     | 6-digit code                                                                                                  |
| `auth.code.devHint`                   | Development preview: no code is sent. Any 6 digits work.                                                      |
| `auth.code.verify`                    | Continue                                                                                                      |
| `auth.code.verifying`                 | Checking…                                                                                                     |
| `auth.code.change`                    | Use another number or email                                                                                   |
| `auth.profile.title`                  | Complete your profile                                                                                         |
| `auth.profile.body`                   | This is your first time here. Tell us who you are.                                                            |
| `auth.profile.fullName`               | Full name                                                                                                     |
| `auth.profile.fullNameHint`           | As it should appear on your certificate.                                                                      |
| `auth.profile.gender`                 | Gender                                                                                                        |
| `auth.profile.genderHint`             | Men's and women's classes are separate. This decides your track, and only an admin can change it later.       |
| `auth.profile.country`                | Country you live in                                                                                           |
| `auth.profile.whatsapp`               | WhatsApp number                                                                                               |
| `auth.profile.whatsappHint`           | Optional, with country code, for example +91 98765 43210. Leave empty if it is the number you signed in with. |
| `auth.profile.save`                   | Create my account                                                                                             |
| `auth.profile.saving`                 | Saving…                                                                                                       |
| `auth.errors.required`                | Please fill this in.                                                                                          |
| `auth.errors.invalid`                 | This does not look right.                                                                                     |
| `auth.errors.invalid_phone`           | Enter the number with its country code, digits only.                                                          |
| `auth.errors.invalid_email`           | Enter an email address like name@example.com.                                                                 |
| `auth.errors.too_long`                | This is too long.                                                                                             |
| `auth.errors.code`                    | That code is not right. Check it and try again.                                                               |
| `auth.errors.failedTitle`             | That did not work                                                                                             |
| `auth.errors.failedBody`              | Please try again in a moment.                                                                                 |
| `auth.firebase.emulatorHint`          | Development: no SMS is sent. The code is shown in the sign-in emulator window (pnpm dev:auth).                |
| `auth.firebase.problems.invalidPhone` | This number does not look right. Check the country code and the number.                                       |
| `auth.firebase.problems.wrongCode`    | That code is not right. Check it and try again.                                                               |
| `auth.firebase.problems.codeExpired`  | This code has expired. Go back and ask for a new one.                                                         |
| `auth.firebase.problems.tooManyTries` | Too many tries. Please wait a few minutes, or sign in another way.                                            |
| `auth.firebase.problems.cancelled`    | Sign-in was cancelled.                                                                                        |
| `auth.firebase.problems.offline`      | No internet connection. Check your connection and try again.                                                  |
| `auth.firebase.problems.failed`       | Please try again in a moment, or sign in another way.                                                         |
| `auth.firebase.mailpitHint`           | Development: the email goes to the team test mailbox (Mailpit, http://ramshad-pc:8025), not to a real inbox.  |
| `auth.firebase.problems.invalidEmail` | This email address does not look right.                                                                       |
| `auth.firebase.problems.tooManySent`  | Too many codes were sent to this address in the last hour. Wait a while, or sign in another way.              |
| `auth.firebase.problems.emailNotSent` | The email could not be sent just now. Try again, or sign in another way.                                      |
| `auth.details.title`                  | A few quick questions                                                                                         |
| `auth.details.body`                   | So we can open the right course for you.                                                                      |
| `auth.details.fullName`               | Full name                                                                                                     |
| `auth.details.fullNameHint`           | As it should appear on your certificate.                                                                      |
| `auth.details.gender`                 | Gender                                                                                                        |
| `auth.details.genderHint`             | Men's and women's classes are separate. This decides your track, and only an admin can change it later.       |
| `auth.details.country`                | Country you live in                                                                                           |
| `auth.details.state`                  | State                                                                                                         |
| `auth.details.district`               | District                                                                                                      |
| `auth.details.chooseDistrict`         | Choose your district                                                                                          |
| `auth.details.place`                  | Town or village                                                                                               |
| `auth.details.whatsapp`               | WhatsApp number                                                                                               |
| `auth.details.whatsappHint`           | Optional, with country code, for example +91 98765 43210. For class updates.                                  |
| `auth.details.agree`                  | I agree to the <link>Privacy Policy</link>                                                                    |
| `auth.details.agreeRequired`          | Please tick this to go on.                                                                                    |
| `auth.details.save`                   | Continue                                                                                                      |
| `auth.details.saving`                 | Saving…                                                                                                       |
| `auth.details.consentTitle`           | Our privacy policy                                                                                            |
| `auth.details.consentBody`            | Please read our privacy policy and agree to it to go on.                                                      |
| `auth.details.agreeSave`              | Agree and continue                                                                                            |
| `auth.details.genderLockedTitle`      | Gender cannot be changed here                                                                                 |
| `auth.details.genderLockedBody`       | Only the SUFFA office can change it. Contact the office if it is wrong.                                       |

## messages/ml/learn.json (193)

| Key                                            | English                                                                                                                            |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `learn.meta.title`                             | My learning                                                                                                                        |
| `learn.nav.label`                              | Student sections                                                                                                                   |
| `learn.nav.learning`                           | My learning                                                                                                                        |
| `learn.nav.myCourse`                           | My course                                                                                                                          |
| `learn.nav.doubts`                             | My doubts                                                                                                                          |
| `learn.nav.profile`                            | Profile                                                                                                                            |
| `learn.nav.courses`                            | Courses                                                                                                                            |
| `learn.nav.signOut`                            | Sign out                                                                                                                           |
| `learn.nav.signingOut`                         | Signing out…                                                                                                                       |
| `learn.gate.checking`                          | Checking your sign-in…                                                                                                             |
| `learn.gate.redirecting`                       | Taking you to sign in…                                                                                                             |
| `learn.home.greeting`                          | Welcome, {name}                                                                                                                    |
| `learn.home.lead`                              | Your courses and the free classes open to you.                                                                                     |
| `learn.home.myCourses`                         | My courses                                                                                                                         |
| `learn.home.noCoursesTitle`                    | You have not joined a course yet                                                                                                   |
| `learn.home.noCoursesBody`                     | Start with the free classes below, or choose a course for your track.                                                              |
| `learn.home.browseCourses`                     | Browse courses                                                                                                                     |
| `learn.home.freeClasses`                       | Free classes                                                                                                                       |
| `learn.home.noFreeClasses`                     | No free classes are published yet.                                                                                                 |
| `learn.home.openCourse`                        | Open course                                                                                                                        |
| `learn.home.openCourseLabel`                   | Open {title}                                                                                                                       |
| `learn.home.classCount`                        | {count, plural, =0 {No classes published yet} one {# class} other {# classes}}                                                     |
| `learn.home.pendingTitle`                      | Waiting for payment                                                                                                                |
| `learn.home.pendingBody`                       | Payment opens when the fee is announced. The classes open once it is paid.                                                         |
| `learn.course.back`                            | My learning                                                                                                                        |
| `learn.course.notFoundTitle`                   | Course not found                                                                                                                   |
| `learn.course.notFoundBody`                    | You are not in this course, or the link is wrong.                                                                                  |
| `learn.course.classes`                         | Classes                                                                                                                            |
| `learn.course.noClasses`                       | No classes are published in this course yet.                                                                                       |
| `learn.course.since`                           | Joined {date}                                                                                                                      |
| `learn.classItem.locked`                       | Locked                                                                                                                             |
| `learn.classItem.watch`                        | Watch                                                                                                                              |
| `learn.classItem.watchLabel`                   | Watch {title}                                                                                                                      |
| `learn.lesson.back`                            | My learning                                                                                                                        |
| `learn.lesson.loading`                         | Loading class…                                                                                                                     |
| `learn.lesson.notFoundTitle`                   | Class not found                                                                                                                    |
| `learn.lesson.notFoundBody`                    | It may have been removed, or the link is wrong.                                                                                    |
| `learn.lesson.lockedTitle`                     | This class is locked                                                                                                               |
| `learn.lesson.lockedBody`                      | It is for students enrolled in its course.                                                                                         |
| `learn.lesson.seeCourses`                      | See courses                                                                                                                        |
| `learn.lesson.playerSoon`                      | Playback is not connected in this preview. The real player streams the class from the video service.                               |
| `learn.lesson.published`                       | Published {date}                                                                                                                   |
| `learn.lesson.subject`                         | Subject                                                                                                                            |
| `learn.lesson.doubtsTitle`                     | Doubts on this class                                                                                                               |
| `learn.lesson.doubtsEmpty`                     | You have not asked anything on this class yet.                                                                                     |
| `learn.ask.title`                              | Ask a doubt                                                                                                                        |
| `learn.ask.label`                              | Your doubt                                                                                                                         |
| `learn.ask.hint`                               | Ask about something in this class. Up to {max} characters.                                                                         |
| `learn.ask.anonymous`                          | Ask without showing my name                                                                                                        |
| `learn.ask.anonymousHint`                      | Your name is hidden from the teacher answering.                                                                                    |
| `learn.ask.submit`                             | Send doubt                                                                                                                         |
| `learn.ask.sending`                            | Sending…                                                                                                                           |
| `learn.ask.sentTitle`                          | Doubt sent                                                                                                                         |
| `learn.ask.sentBody`                           | You will see the answer here and in My doubts.                                                                                     |
| `learn.ask.failedTitle`                        | Your doubt was not sent                                                                                                            |
| `learn.ask.failedBody`                         | Please try again in a moment.                                                                                                      |
| `learn.ask.required`                           | Write your doubt first.                                                                                                            |
| `learn.ask.tooLong`                            | Your doubt is too long. Shorten it a little.                                                                                       |
| `learn.doubts.title`                           | My doubts                                                                                                                          |
| `learn.doubts.description`                     | Everything you have asked, with the answers.                                                                                       |
| `learn.doubts.loading`                         | Loading your doubts…                                                                                                               |
| `learn.doubts.loadError`                       | Your doubts could not be loaded.                                                                                                   |
| `learn.doubts.empty`                           | You have not asked any doubts yet. Open a class to ask one.                                                                        |
| `learn.doubts.asked`                           | Asked {when}                                                                                                                       |
| `learn.doubts.anonymous`                       | Asked without your name                                                                                                            |
| `learn.doubts.answerBy`                        | Answered by {name}, {when}                                                                                                         |
| `learn.doubts.waiting`                         | Waiting for an answer from the asatid.                                                                                             |
| `learn.doubts.openClass`                       | Open class                                                                                                                         |
| `learn.profile.title`                          | Profile                                                                                                                            |
| `learn.profile.description`                    | Your details, courses and receipts.                                                                                                |
| `learn.profile.details`                        | Your details                                                                                                                       |
| `learn.profile.fullName`                       | Name                                                                                                                               |
| `learn.profile.track`                          | Track                                                                                                                              |
| `learn.profile.phone`                          | Phone                                                                                                                              |
| `learn.profile.whatsapp`                       | WhatsApp                                                                                                                           |
| `learn.profile.email`                          | Email                                                                                                                              |
| `learn.profile.country`                        | Country                                                                                                                            |
| `learn.profile.notGiven`                       | Not given                                                                                                                          |
| `learn.profile.changeHint`                     | To change your name or track, contact the SUFFA office.                                                                            |
| `learn.profile.courses`                        | My courses                                                                                                                         |
| `learn.profile.noCourses`                      | You have not joined a course yet.                                                                                                  |
| `learn.profile.receipts`                       | Receipts                                                                                                                           |
| `learn.profile.noReceipts`                     | No payments yet.                                                                                                                   |
| `learn.profile.receiptNo`                      | Receipt {number}                                                                                                                   |
| `learn.profile.paidOn`                         | Paid {date}                                                                                                                        |
| `learn.myCourse.title`                         | My course                                                                                                                          |
| `learn.myCourse.description`                   | Your course, plan, access dates and receipts.                                                                                      |
| `learn.myCourse.signedOutTitle`                | Sign in to see your course                                                                                                         |
| `learn.myCourse.signedOutBody`                 | Your course, plan and receipts show here once you are signed in.                                                                   |
| `learn.myCourse.signIn`                        | Sign in                                                                                                                            |
| `learn.myCourse.noCourseTitle`                 | You have not joined a course yet                                                                                                   |
| `learn.myCourse.noCourseBody`                  | Choose a course and a plan. Your course and receipts then show here.                                                               |
| `learn.myCourse.browseCourses`                 | See the courses                                                                                                                    |
| `learn.myCourse.batch`                         | Batch                                                                                                                              |
| `learn.myCourse.subjects`                      | Subjects                                                                                                                           |
| `learn.myCourse.plan`                          | Plan                                                                                                                               |
| `learn.myCourse.planValue`                     | {months, plural, one {# month} other {# months}} · {price}                                                                         |
| `learn.myCourse.accessLabel`                   | Access                                                                                                                             |
| `learn.myCourse.access.active`                 | Paid and open                                                                                                                      |
| `learn.myCourse.access.payment_due`            | Payment due                                                                                                                        |
| `learn.myCourse.access.ended`                  | Ended                                                                                                                              |
| `learn.myCourse.accessUntil`                   | Paid up to                                                                                                                         |
| `learn.myCourse.notPaidYet`                    | Not paid yet                                                                                                                       |
| `learn.myCourse.joined`                        | Joined                                                                                                                             |
| `learn.myCourse.opensTitle`                    | Lessons open on {date} (1 Ramadan)                                                                                                 |
| `learn.myCourse.opensBody`                     | Your place is ready. The lessons of your batch open on that day.                                                                   |
| `learn.myCourse.paymentWaitingTitle`           | Your payment is being confirmed                                                                                                    |
| `learn.myCourse.paymentWaitingBody`            | This can take a few minutes. Do not pay again.                                                                                     |
| `learn.myCourse.receipts`                      | Receipts                                                                                                                           |
| `learn.myCourse.noReceipts`                    | No receipts yet. A receipt is added here each time a payment is confirmed.                                                         |
| `learn.myCourse.receiptNo`                     | Receipt {number}                                                                                                                   |
| `learn.myCourse.paidOn`                        | Paid {date}                                                                                                                        |
| `learn.myCourse.paid`                          | Paid                                                                                                                               |
| `learn.myCourse.refunded`                      | Refunded                                                                                                                           |
| `learn.apply.title`                            | Apply                                                                                                                              |
| `learn.apply.titleFor`                         | Apply for the {course}                                                                                                             |
| `learn.apply.description`                      | Choose your subjects and a plan, then pay online.                                                                                  |
| `learn.apply.signedOutTitle`                   | Sign in to apply                                                                                                                   |
| `learn.apply.signedOutBody`                    | Sign in first. You come back to this page afterwards.                                                                              |
| `learn.apply.signIn`                           | Sign in                                                                                                                            |
| `learn.apply.notFoundTitle`                    | Course not found                                                                                                                   |
| `learn.apply.notFoundBody`                     | The link may be wrong. Choose a course from the courses page.                                                                      |
| `learn.apply.freeTitle`                        | This course is free                                                                                                                |
| `learn.apply.freeBody`                         | You do not need to apply or pay. Its classes are open to you.                                                                      |
| `learn.apply.openLearning`                     | Go to my learning                                                                                                                  |
| `learn.apply.alreadyTitle`                     | You are already in this course                                                                                                     |
| `learn.apply.alreadyBody`                      | Nothing is due now. See your plan and receipts on My course.                                                                       |
| `learn.apply.openMyCourse`                     | Open My course                                                                                                                     |
| `learn.apply.waitingTitle`                     | Do not pay again                                                                                                                   |
| `learn.apply.waitingBody`                      | A payment for this course is still being checked. It shows on My course within a few minutes.                                      |
| `learn.apply.subjectsTitle`                    | Your subjects                                                                                                                      |
| `learn.apply.subjectsHint`                     | Choose one subject or both. The fee is the same.                                                                                   |
| `learn.apply.chooseSubject`                    | Choose at least one subject.                                                                                                       |
| `learn.apply.plansTitle`                       | Your plan                                                                                                                          |
| `learn.apply.choosePlan`                       | Choose a plan.                                                                                                                     |
| `learn.apply.noPlans`                          | No plan is on sale for this course just now.                                                                                       |
| `learn.apply.pay`                              | Pay                                                                                                                                |
| `learn.apply.payAmount`                        | Pay {amount}                                                                                                                       |
| `learn.apply.paying`                           | Opening the payment…                                                                                                               |
| `learn.apply.payHint`                          | Payment is by Razorpay: UPI, card or netbanking. Your place is confirmed once Razorpay confirms the payment.                       |
| `learn.apply.months`                           | {count, plural, one {# month} other {# months}}                                                                                    |
| `learn.apply.wasPrice`                         | Was                                                                                                                                |
| `learn.apply.save`                             | save {amount}                                                                                                                      |
| `learn.apply.problems.needsDetails.title`      | Finish signing up first                                                                                                            |
| `learn.apply.problems.needsDetails.body`       | Agree to the privacy policy and fill in your details, then come back here.                                                         |
| `learn.apply.problems.needsDetails.link`       | Finish signing up                                                                                                                  |
| `learn.apply.problems.wrongTrack.title`        | This course is for the other track                                                                                                 |
| `learn.apply.problems.wrongTrack.body`         | Men's and women's classes are separate. Choose the course for your track.                                                          |
| `learn.apply.problems.admissionsClosed.title`  | Admissions are closed                                                                                                              |
| `learn.apply.problems.admissionsClosed.body`   | No batch of this course is taking students now. Look again later.                                                                  |
| `learn.apply.problems.alreadyEnrolled.title`   | You are already in this course                                                                                                     |
| `learn.apply.problems.alreadyEnrolled.body`    | Nothing is due now. See your course on My course.                                                                                  |
| `learn.apply.problems.nothingDue.title`        | Nothing to pay now                                                                                                                 |
| `learn.apply.problems.nothingDue.body`         | Your paid months have not ended. See them on My course.                                                                            |
| `learn.apply.problems.planRetired.title`       | This plan has changed                                                                                                              |
| `learn.apply.problems.planRetired.body`        | Its price changed. Choose a plan again.                                                                                            |
| `learn.apply.problems.paymentsNotSetUp.title`  | Online payment is not open yet                                                                                                     |
| `learn.apply.problems.paymentsNotSetUp.body`   | Please try again later, or contact the office.                                                                                     |
| `learn.apply.problems.providerFailed.title`    | The payment could not start                                                                                                        |
| `learn.apply.problems.providerFailed.body`     | Razorpay did not answer. Nothing was taken. Try again in a moment.                                                                 |
| `learn.apply.problems.offline.title`           | No internet connection                                                                                                             |
| `learn.apply.problems.offline.body`            | Check your connection and try again.                                                                                               |
| `learn.apply.problems.failed.title`            | That did not work                                                                                                                  |
| `learn.apply.problems.failed.body`             | Please try again in a moment.                                                                                                      |
| `learn.apply.problems.closed.title`            | Payment not finished                                                                                                               |
| `learn.apply.problems.closed.body`             | The payment window was closed. If money was taken from your account, do not pay again: it shows on My course within a few minutes. |
| `learn.apply.problems.checkoutFailed.title`    | The payment did not go through                                                                                                     |
| `learn.apply.problems.checkoutFailed.body`     | No money was taken. You can try again, perhaps another way.                                                                        |
| `learn.apply.problems.checkoutNotLoaded.title` | The payment window did not open                                                                                                    |
| `learn.apply.problems.checkoutNotLoaded.body`  | Check your connection, or turn off any blocker for this site, and try again.                                                       |
| `learn.payment.title`                          | Your payment                                                                                                                       |
| `learn.payment.signedOutTitle`                 | Sign in to see your payment                                                                                                        |
| `learn.payment.signIn`                         | Sign in                                                                                                                            |
| `learn.payment.notFoundTitle`                  | Payment not found                                                                                                                  |
| `learn.payment.notFoundBody`                   | The link may be wrong. See your payments on My course.                                                                             |
| `learn.payment.paid.title`                     | Payment received                                                                                                                   |
| `learn.payment.paid.body`                      | Thank you. Your place is confirmed, and the receipt is on its way by email.                                                        |
| `learn.payment.pending.title`                  | Do not pay again                                                                                                                   |
| `learn.payment.pending.body`                   | We are checking your payment with Razorpay. This page updates by itself.                                                           |
| `learn.payment.pending.slowBody`               | This is taking longer than usual. Do not pay again: look at My course in a few minutes.                                            |
| `learn.payment.failed.title`                   | The payment did not go through                                                                                                     |
| `learn.payment.failed.body`                    | No money was taken. You can try again.                                                                                             |
| `learn.payment.refunded.title`                 | This payment was refunded                                                                                                          |
| `learn.payment.refunded.body`                  | The money was given back to you.                                                                                                   |
| `learn.payment.tryAgain`                       | Try again                                                                                                                          |
| `learn.payment.detailsTitle`                   | Payment details                                                                                                                    |
| `learn.payment.course`                         | Course                                                                                                                             |
| `learn.payment.plan`                           | Plan                                                                                                                               |
| `learn.payment.amount`                         | Amount                                                                                                                             |
| `learn.payment.started`                        | Started                                                                                                                            |
| `learn.payment.receiptNo`                      | Receipt number                                                                                                                     |
| `learn.payment.openMyCourse`                   | Open My course                                                                                                                     |
| `learn.payment.months`                         | {count, plural, one {# month} other {# months}}                                                                                    |

## messages/ml/admin.json (207)

| Key                                       | English                                                                                                                                      |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `admin.meta.title`                        | SUFFA Admin                                                                                                                                  |
| `admin.meta.pageTitle`                    | {page} \| SUFFA Admin                                                                                                                        |
| `admin.brand.area`                        | Admin                                                                                                                                        |
| `admin.brand.panel`                       | Control panel                                                                                                                                |
| `admin.skipToContent`                     | Skip to content                                                                                                                              |
| `admin.nav.label`                         | Admin sections                                                                                                                               |
| `admin.nav.overview`                      | Overview                                                                                                                                     |
| `admin.nav.classes`                       | Classes                                                                                                                                      |
| `admin.nav.students`                      | Students                                                                                                                                     |
| `admin.nav.payments`                      | Payments                                                                                                                                     |
| `admin.nav.doubts`                        | Doubts                                                                                                                                       |
| `admin.nav.website`                       | Open the website                                                                                                                             |
| `admin.nav.groups.overview`               | Overview                                                                                                                                     |
| `admin.nav.groups.people`                 | People                                                                                                                                       |
| `admin.nav.groups.academics`              | Academics                                                                                                                                    |
| `admin.nav.groups.money`                  | Money                                                                                                                                        |
| `admin.nav.openMenu`                      | Open menu                                                                                                                                    |
| `admin.nav.closeMenu`                     | Close menu                                                                                                                                   |
| `admin.devPreview.title`                  | Development preview                                                                                                                          |
| `admin.devPreview.body`                   | Sample data, saved in this browser only and shared with the website preview. Nothing is sent to the SUFFA API.                               |
| `admin.devPreview.reset`                  | Reset sample data                                                                                                                            |
| `admin.devPreview.clear`                  | Remove all classes                                                                                                                           |
| `admin.devPreview.failSaves`              | Make saving fail, to test errors                                                                                                             |
| `admin.devPreview.womenTrack`             | This admin may see the women's track                                                                                                         |
| `admin.overview.title`                    | Overview                                                                                                                                     |
| `admin.overview.description`              | Students, payments, doubts and classes at a glance.                                                                                          |
| `admin.overview.addStudent`               | Add student                                                                                                                                  |
| `admin.overview.stats.label`              | Totals                                                                                                                                       |
| `admin.overview.stats.students`           | Students                                                                                                                                     |
| `admin.overview.stats.studentsSplit`      | {men} men · {women} women                                                                                                                    |
| `admin.overview.stats.studentsMenOnly`    | {men} men · women's track hidden                                                                                                             |
| `admin.overview.stats.enrolments`         | Active in a course                                                                                                                           |
| `admin.overview.stats.pendingPayment`     | {count} waiting for payment                                                                                                                  |
| `admin.overview.stats.payments`           | Payments received                                                                                                                            |
| `admin.overview.stats.paymentsHint`       | From Razorpay                                                                                                                                |
| `admin.overview.stats.openDoubts`         | Open doubts                                                                                                                                  |
| `admin.overview.stats.openDoubtsHint`     | Waiting for an answer                                                                                                                        |
| `admin.overview.stats.classes`            | Published classes                                                                                                                            |
| `admin.overview.stats.drafts`             | {count, plural, one {# draft} other {# drafts}}                                                                                              |
| `admin.overview.openDoubts`               | Open doubts                                                                                                                                  |
| `admin.overview.noOpenDoubts`             | No doubts are waiting. Well done.                                                                                                            |
| `admin.overview.allDoubts`                | All doubts                                                                                                                                   |
| `admin.overview.recentPayments`           | Recent payments                                                                                                                              |
| `admin.overview.noPayments`               | No payments yet.                                                                                                                             |
| `admin.overview.allPayments`              | All payments                                                                                                                                 |
| `admin.overview.recentTitle`              | Recently edited classes                                                                                                                      |
| `admin.overview.viewAll`                  | All classes                                                                                                                                  |
| `admin.overview.drafts`                   | {count, plural, one {# draft is not published yet.} other {# drafts are not published yet.}}                                                 |
| `admin.overview.reviewDrafts`             | Review drafts                                                                                                                                |
| `admin.students.title`                    | Students                                                                                                                                     |
| `admin.students.description`              | Everyone with a student account: who joined, how, and in which course.                                                                       |
| `admin.students.add`                      | Add student                                                                                                                                  |
| `admin.students.loading`                  | Loading students…                                                                                                                            |
| `admin.students.loadError`                | Students could not be loaded.                                                                                                                |
| `admin.students.search`                   | Search by name, phone or email                                                                                                               |
| `admin.students.trackFilter`              | Track                                                                                                                                        |
| `admin.students.statusFilter`             | Course                                                                                                                                       |
| `admin.students.all`                      | All                                                                                                                                          |
| `admin.students.men`                      | Men                                                                                                                                          |
| `admin.students.women`                    | Women                                                                                                                                        |
| `admin.students.active`                   | Active                                                                                                                                       |
| `admin.students.pending`                  | Waiting for payment                                                                                                                          |
| `admin.students.noCourse`                 | No course                                                                                                                                    |
| `admin.students.showing`                  | Showing {shown} of {total}                                                                                                                   |
| `admin.students.columnName`               | Name                                                                                                                                         |
| `admin.students.columnTrack`              | Track                                                                                                                                        |
| `admin.students.columnPhone`              | Phone                                                                                                                                        |
| `admin.students.columnCountry`            | Country                                                                                                                                      |
| `admin.students.columnCourses`            | Courses                                                                                                                                      |
| `admin.students.columnJoined`             | Joined                                                                                                                                       |
| `admin.students.noCourseYet`              | No course yet                                                                                                                                |
| `admin.students.emptyTitle`               | No students yet                                                                                                                              |
| `admin.students.emptyBody`                | Students appear here when they register on the website or app, or when you add them.                                                         |
| `admin.students.noMatchesTitle`           | No students match                                                                                                                            |
| `admin.students.noMatchesBody`            | Try another name or number, or clear the filters.                                                                                            |
| `admin.students.clearFilters`             | Clear search and filters                                                                                                                     |
| `admin.students.womenHidden`              | Women's-track students are hidden: your account does not have permission to see them.                                                        |
| `admin.students.view`                     | View                                                                                                                                         |
| `admin.students.viewLabel`                | View {name}                                                                                                                                  |
| `admin.student.back`                      | Students                                                                                                                                     |
| `admin.student.loading`                   | Loading student…                                                                                                                             |
| `admin.student.notFoundTitle`             | Student not found                                                                                                                            |
| `admin.student.notFoundBody`              | The link may be wrong, or you do not have permission to see this student.                                                                    |
| `admin.student.added`                     | Student added                                                                                                                                |
| `admin.student.addedBody`                 | They can sign in with their phone number.                                                                                                    |
| `admin.student.details`                   | Details                                                                                                                                      |
| `admin.student.phone`                     | Phone                                                                                                                                        |
| `admin.student.whatsapp`                  | WhatsApp                                                                                                                                     |
| `admin.student.email`                     | Email                                                                                                                                        |
| `admin.student.country`                   | Country                                                                                                                                      |
| `admin.student.gender`                    | Gender                                                                                                                                       |
| `admin.student.joined`                    | Joined                                                                                                                                       |
| `admin.student.notGiven`                  | Not given                                                                                                                                    |
| `admin.student.enrolments`                | Courses                                                                                                                                      |
| `admin.student.noEnrolments`              | Not in any course yet.                                                                                                                       |
| `admin.student.columnCourse`              | Course                                                                                                                                       |
| `admin.student.columnStatus`              | Status                                                                                                                                       |
| `admin.student.columnSource`              | How they joined                                                                                                                              |
| `admin.student.columnSince`               | Since                                                                                                                                        |
| `admin.student.payments`                  | Payments                                                                                                                                     |
| `admin.student.noPayments`                | No payments.                                                                                                                                 |
| `admin.student.doubts`                    | Doubts asked                                                                                                                                 |
| `admin.student.noDoubts`                  | No doubts asked, or all were asked anonymously.                                                                                              |
| `admin.studentForm.title`                 | Add student                                                                                                                                  |
| `admin.studentForm.description`           | For students who join through the office: scholarships, or people who cannot register themselves. They sign in later with this phone number. |
| `admin.studentForm.back`                  | Students                                                                                                                                     |
| `admin.studentForm.fullName`              | Full name                                                                                                                                    |
| `admin.studentForm.fullNameHint`          | As it should appear on their certificate.                                                                                                    |
| `admin.studentForm.gender`                | Gender                                                                                                                                       |
| `admin.studentForm.genderHint`            | Decides the track: men's or women's.                                                                                                         |
| `admin.studentForm.genderNoWomen`         | Your account cannot add women's-track students.                                                                                              |
| `admin.studentForm.phoneCountry`          | Country code                                                                                                                                 |
| `admin.studentForm.phone`                 | Mobile number                                                                                                                                |
| `admin.studentForm.phoneHint`             | They sign in with this number.                                                                                                               |
| `admin.studentForm.whatsappSame`          | WhatsApp is on this number                                                                                                                   |
| `admin.studentForm.whatsapp`              | WhatsApp number                                                                                                                              |
| `admin.studentForm.whatsappHint`          | With country code, for example +971 50 123 4567.                                                                                             |
| `admin.studentForm.email`                 | Email                                                                                                                                        |
| `admin.studentForm.emailHint`             | Optional.                                                                                                                                    |
| `admin.studentForm.country`               | Country they live in                                                                                                                         |
| `admin.studentForm.course`                | Course                                                                                                                                       |
| `admin.studentForm.courseHint`            | Optional. Only courses for the chosen track are listed.                                                                                      |
| `admin.studentForm.noCourse`              | No course for now                                                                                                                            |
| `admin.studentForm.source`                | How they join                                                                                                                                |
| `admin.studentForm.sourceManual`          | Added by the office                                                                                                                          |
| `admin.studentForm.sourceManualHint`      | For example, paid at the office.                                                                                                             |
| `admin.studentForm.sourceScholarship`     | Scholarship                                                                                                                                  |
| `admin.studentForm.sourceScholarshipHint` | No fee is charged.                                                                                                                           |
| `admin.studentForm.save`                  | Add student                                                                                                                                  |
| `admin.studentForm.saving`                | Adding…                                                                                                                                      |
| `admin.studentForm.cancel`                | Cancel                                                                                                                                       |
| `admin.studentForm.checkTitle`            | Check the highlighted fields                                                                                                                 |
| `admin.studentForm.failedTitle`           | The student was not added                                                                                                                    |
| `admin.studentForm.failedBody`            | Please try again. If it keeps failing, tell the web team.                                                                                    |
| `admin.studentForm.forbiddenTitle`        | You cannot add this student                                                                                                                  |
| `admin.studentForm.forbiddenBody`         | Your account does not have permission for the women's track.                                                                                 |
| `admin.studentForm.errors.required`       | Please fill this in.                                                                                                                         |
| `admin.studentForm.errors.invalid`        | This does not look right.                                                                                                                    |
| `admin.studentForm.errors.invalid_phone`  | Enter the number with its country code, digits only.                                                                                         |
| `admin.studentForm.errors.invalid_email`  | Enter an email address like name@example.com.                                                                                                |
| `admin.studentForm.errors.too_long`       | This is too long.                                                                                                                            |
| `admin.studentForm.errors.taken`          | A student with this phone number already exists.                                                                                             |
| `admin.studentForm.errors.wrong_track`    | This course is for the other track.                                                                                                          |
| `admin.payments.title`                    | Payments                                                                                                                                     |
| `admin.payments.description`              | Course fees received through Razorpay.                                                                                                       |
| `admin.payments.readOnly`                 | Payments are recorded by the API when Razorpay confirms them. They cannot be added or changed here.                                          |
| `admin.payments.loading`                  | Loading payments…                                                                                                                            |
| `admin.payments.loadError`                | Payments could not be loaded.                                                                                                                |
| `admin.payments.search`                   | Search by name or receipt number                                                                                                             |
| `admin.payments.received`                 | Received                                                                                                                                     |
| `admin.payments.count`                    | {count, plural, one {# payment} other {# payments}}                                                                                          |
| `admin.payments.showing`                  | Showing {shown} of {total}                                                                                                                   |
| `admin.payments.columnReceipt`            | Receipt                                                                                                                                      |
| `admin.payments.columnStudent`            | Student                                                                                                                                      |
| `admin.payments.columnCourse`             | Course                                                                                                                                       |
| `admin.payments.columnAmount`             | Amount                                                                                                                                       |
| `admin.payments.columnMethod`             | Method                                                                                                                                       |
| `admin.payments.columnStatus`             | Status                                                                                                                                       |
| `admin.payments.columnDate`               | Paid on                                                                                                                                      |
| `admin.payments.emptyTitle`               | No payments yet                                                                                                                              |
| `admin.payments.emptyBody`                | Payments appear here when students pay for a course.                                                                                         |
| `admin.payments.noMatches`                | No payments match this search.                                                                                                               |
| `admin.payments.womenHidden`              | Payments by women's-track students are hidden from your account.                                                                             |
| `admin.doubts.title`                      | Doubts                                                                                                                                       |
| `admin.doubts.description`                | Questions students asked on their classes. Answers come from the asatid.                                                                     |
| `admin.doubts.loading`                    | Loading doubts…                                                                                                                              |
| `admin.doubts.loadError`                  | Doubts could not be loaded.                                                                                                                  |
| `admin.doubts.filterLabel`                | Show                                                                                                                                         |
| `admin.doubts.open`                       | Waiting                                                                                                                                      |
| `admin.doubts.answered`                   | Answered                                                                                                                                     |
| `admin.doubts.all`                        | All                                                                                                                                          |
| `admin.doubts.anonymous`                  | Anonymous student                                                                                                                            |
| `admin.doubts.askedWhen`                  | Asked {when}                                                                                                                                 |
| `admin.doubts.onClass`                    | On {title}                                                                                                                                   |
| `admin.doubts.answer`                     | Answer                                                                                                                                       |
| `admin.doubts.answerLabel`                | Answer the doubt on {title}                                                                                                                  |
| `admin.doubts.view`                       | View                                                                                                                                         |
| `admin.doubts.viewLabel`                  | View the doubt on {title}                                                                                                                    |
| `admin.doubts.emptyOpen`                  | No doubts are waiting for an answer.                                                                                                         |
| `admin.doubts.emptyAnswered`              | No doubts have been answered yet.                                                                                                            |
| `admin.doubts.emptyAll`                   | No doubts yet.                                                                                                                               |
| `admin.doubts.womenHidden`                | Doubts from the women's track are hidden from your account.                                                                                  |
| `admin.doubt.back`                        | Doubts                                                                                                                                       |
| `admin.doubt.loading`                     | Loading doubt…                                                                                                                               |
| `admin.doubt.notFoundTitle`               | Doubt not found                                                                                                                              |
| `admin.doubt.notFoundBody`                | The link may be wrong, or you do not have permission to see it.                                                                              |
| `admin.doubt.question`                    | The doubt                                                                                                                                    |
| `admin.doubt.askedBy`                     | Asked by                                                                                                                                     |
| `admin.doubt.class`                       | Class                                                                                                                                        |
| `admin.doubt.subject`                     | Subject                                                                                                                                      |
| `admin.doubt.asked`                       | Asked                                                                                                                                        |
| `admin.doubt.answerTitle`                 | Answer                                                                                                                                       |
| `admin.doubt.answerLabel`                 | Your answer                                                                                                                                  |
| `admin.doubt.answerHint`                  | Answers are given only by the ustad or an academic team member allowed to answer. Up to {max} characters.                                    |
| `admin.doubt.noPermission`                | Your account can read doubts but not answer them.                                                                                            |
| `admin.doubt.send`                        | Send answer                                                                                                                                  |
| `admin.doubt.sending`                     | Sending…                                                                                                                                     |
| `admin.doubt.update`                      | Save the new answer                                                                                                                          |
| `admin.doubt.change`                      | Change the answer                                                                                                                            |
| `admin.doubt.cancel`                      | Cancel                                                                                                                                       |
| `admin.doubt.answeredBy`                  | Answered by {name}, {when}                                                                                                                   |
| `admin.doubt.sentTitle`                   | Answer sent                                                                                                                                  |
| `admin.doubt.sentBody`                    | The student sees it in My doubts.                                                                                                            |
| `admin.doubt.failedTitle`                 | The answer was not sent                                                                                                                      |
| `admin.doubt.failedBody`                  | Please try again in a moment.                                                                                                                |
| `admin.doubt.required`                    | Write the answer first.                                                                                                                      |
| `admin.doubt.tooLong`                     | The answer is too long.                                                                                                                      |

## messages/ml/media.json (94)

| Key                                             | English                                                                                                 |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `media.classes.addClass`                        | Add class                                                                                               |
| `media.classes.edit`                            | Edit                                                                                                    |
| `media.classes.editLabel`                       | Edit {title}                                                                                            |
| `media.classes.edited`                          | Edited {when}                                                                                           |
| `media.classes.noMedia`                         | No media yet                                                                                            |
| `media.classes.loading`                         | Loading classes…                                                                                        |
| `media.classes.loadError`                       | Classes could not be loaded.                                                                            |
| `media.classes.retry`                           | Try again                                                                                               |
| `media.classes.status.draft`                    | Draft                                                                                                   |
| `media.classes.status.published`                | Published                                                                                               |
| `media.classes.mediaType.video`                 | Video                                                                                                   |
| `media.classes.mediaType.audio`                 | Audio                                                                                                   |
| `media.classes.access.free`                     | Free                                                                                                    |
| `media.classes.access.enrolled`                 | Enrolled students                                                                                       |
| `media.classes.access.notSet`                   | Not set                                                                                                 |
| `media.classes.empty.title`                     | No classes yet                                                                                          |
| `media.classes.empty.body`                      | Add a recorded video or audio class. You can save it as a draft and publish it when the media is ready. |
| `media.classes.list.title`                      | Classes                                                                                                 |
| `media.classes.list.description`                | Every recorded class, published or still a draft.                                                       |
| `media.classes.list.search`                     | Search by title                                                                                         |
| `media.classes.list.statusFilter`               | Status                                                                                                  |
| `media.classes.list.filterAll`                  | All                                                                                                     |
| `media.classes.list.filterDraft`                | Drafts                                                                                                  |
| `media.classes.list.filterPublished`            | Published                                                                                               |
| `media.classes.list.showing`                    | Showing {shown} of {total}                                                                              |
| `media.classes.list.columnTitle`                | Title                                                                                                   |
| `media.classes.list.columnMedia`                | Media                                                                                                   |
| `media.classes.list.columnAccess`               | Access                                                                                                  |
| `media.classes.list.columnStatus`               | Status                                                                                                  |
| `media.classes.list.columnActions`              | Actions                                                                                                 |
| `media.classes.list.noMatchesTitle`             | No classes match                                                                                        |
| `media.classes.list.noMatchesBody`              | Try another title, or show every status.                                                                |
| `media.classes.list.clearFilters`               | Clear search and filter                                                                                 |
| `media.classes.list.columnSubject`              | Subject                                                                                                 |
| `media.classes.form.titleNew`                   | Add class                                                                                               |
| `media.classes.form.titleEdit`                  | Edit class                                                                                              |
| `media.classes.form.back`                       | Classes                                                                                                 |
| `media.classes.form.descriptionNew`             | Fill in what you have now. Save a draft at any time, and publish when the class is complete.            |
| `media.classes.form.lastSaved`                  | Last saved {when}                                                                                       |
| `media.classes.form.unsaved`                    | Unsaved changes                                                                                         |
| `media.classes.form.loading`                    | Loading class…                                                                                          |
| `media.classes.form.loadError`                  | This class could not be loaded.                                                                         |
| `media.classes.form.notFoundTitle`              | Class not found                                                                                         |
| `media.classes.form.notFoundBody`               | It may have been removed, or the link is wrong.                                                         |
| `media.classes.form.titleLabel`                 | Title                                                                                                   |
| `media.classes.form.titleHint`                  | Required, also for a draft.                                                                             |
| `media.classes.form.mediaTypeLabel`             | Media type                                                                                              |
| `media.classes.form.mediaRefLabel`              | Media reference                                                                                         |
| `media.classes.form.mediaRefHintVideo`          | The Cloudflare Stream video ID: 32 letters (a to f) and numbers. Needed to publish.                     |
| `media.classes.form.mediaRefHintAudio`          | The path of the audio file in SUFFA storage, for example audio/fiqh/module-01.m4a. Needed to publish.   |
| `media.classes.form.thumbnailLabel`             | Thumbnail (optional)                                                                                    |
| `media.classes.form.thumbnailHint`              | The path of a JPG, PNG or WebP image in SUFFA storage, for example images/classes/fiqh-01.webp.         |
| `media.classes.form.accessLabel`                | Access                                                                                                  |
| `media.classes.form.accessHint`                 | Who can watch the class once it is published. Needed to publish.                                        |
| `media.classes.form.accessFreeHint`             | Anyone with a SUFFA account.                                                                            |
| `media.classes.form.accessEnrolledHint`         | Only students enrolled in this course.                                                                  |
| `media.classes.form.fieldNames.title`           | Title                                                                                                   |
| `media.classes.form.fieldNames.mediaType`       | Media type                                                                                              |
| `media.classes.form.fieldNames.mediaRef`        | Media reference                                                                                         |
| `media.classes.form.fieldNames.thumbnailRef`    | Thumbnail                                                                                               |
| `media.classes.form.fieldNames.accessLevel`     | Access                                                                                                  |
| `media.classes.form.fieldNames.subjectId`       | Subject                                                                                                 |
| `media.classes.form.errors.titleRequired`       | Enter a title.                                                                                          |
| `media.classes.form.errors.mediaRefRequired`    | Enter the media reference.                                                                              |
| `media.classes.form.errors.accessLevelRequired` | Choose who can watch this class.                                                                        |
| `media.classes.form.errors.tooLong`             | This is too long. Use at most {max} characters.                                                         |
| `media.classes.form.errors.invalid`             | This value is not valid.                                                                                |
| `media.classes.form.errors.invalidVideoRef`     | This is not a Cloudflare Stream video ID. An ID has 32 letters (a to f) and numbers.                    |
| `media.classes.form.errors.invalidAudioRef`     | Use a storage path that ends in .mp3, .m4a, .aac, .ogg or .opus, with no spaces.                        |
| `media.classes.form.errors.invalidImageRef`     | Use a storage path that ends in .jpg, .png or .webp, with no spaces.                                    |
| `media.classes.form.errors.subjectIdRequired`   | Choose a subject.                                                                                       |
| `media.classes.form.actions.saveDraft`          | Save draft                                                                                              |
| `media.classes.form.actions.publish`            | Publish class                                                                                           |
| `media.classes.form.actions.saveChanges`        | Save changes                                                                                            |
| `media.classes.form.actions.moveToDraft`        | Move to draft                                                                                           |
| `media.classes.form.actions.saving`             | Saving…                                                                                                 |
| `media.classes.form.actions.publishing`         | Publishing…                                                                                             |
| `media.classes.form.result.draftSaved`          | Draft saved.                                                                                            |
| `media.classes.form.result.published`           | Class published.                                                                                        |
| `media.classes.form.result.changesSaved`        | Changes saved.                                                                                          |
| `media.classes.form.result.movedToDraft`        | Moved to draft. The class is no longer published.                                                       |
| `media.classes.form.result.backToClasses`       | Back to classes                                                                                         |
| `media.classes.form.result.addAnother`          | Add another class                                                                                       |
| `media.classes.form.invalid.publish`            | To publish this class, fix: {fields}.                                                                   |
| `media.classes.form.invalid.draft`              | To save this draft, fix: {fields}.                                                                      |
| `media.classes.form.saveFailed.title`           | The class was not saved.                                                                                |
| `media.classes.form.saveFailed.body`            | Your changes are still in the form. Check your connection and try again.                                |
| `media.classes.form.saveFailed.code`            | Error code: {code}                                                                                      |
| `media.classes.form.subjectLabel`               | Subject                                                                                                 |
| `media.classes.form.subjectPlaceholder`         | Choose a subject                                                                                        |
| `media.classes.form.subjectLoading`             | Loading subjects…                                                                                       |
| `media.classes.form.subjectLoadError`           | Subjects could not be loaded. Save a draft now, and choose the subject later.                           |
| `media.classes.form.subjectHint`                | Needed to publish.                                                                                      |
| `media.classes.noSubject`                       | No subject yet                                                                                          |

## messages/ml/email.json (16)

| Key                        | English                                                                                     |
| -------------------------- | ------------------------------------------------------------------------------------------- |
| `email.footer`             | SUFFA Online Dars · Alathurpadi Dars Students Association                                   |
| `email.greeting`           | Dear {name},                                                                                |
| `email.greetingNoName`     | Dear student,                                                                               |
| `email.signInCode.subject` | Your SUFFA sign-in code: {code}                                                             |
| `email.signInCode.intro`   | Use this code to sign in to SUFFA Online Dars:                                              |
| `email.signInCode.expires` | It works once, for {minutes} minutes.                                                       |
| `email.signInCode.ignore`  | If you did not ask for this code, you can ignore this email. Nobody can sign in without it. |
| `email.receipt.subject`    | SUFFA receipt {receiptNo}                                                                   |
| `email.receipt.intro`      | We have received your payment. Thank you.                                                   |
| `email.receipt.details`    | Receipt {receiptNo} · {course}, {months}-month plan · paid on {date}                        |
| `email.receipt.keep`       | Keep this email as your receipt.                                                            |
| `email.welcome.subject`    | Welcome to {course}                                                                         |
| `email.welcome.intro`      | You are enrolled in {course}. Welcome to SUFFA Online Dars.                                 |
| `email.welcome.start`      | The first class day is {date}.                                                              |
| `email.welcome.paidUntil`  | Your paid months end on {date}.                                                             |
| `email.welcome.next`       | Sign in to SUFFA Online Dars to see your course.                                            |
