# Strings that need a Malayalam reviewer

Every key below is in `messages/ml/`, but its value is still the English text. Translate the value in the `ml` file and delete the line here. For religious terms, use the academic team's glossary in [docs/glossary.md](../../docs/glossary.md); never use a machine translation for them (the `i18n-strings` skill). Brand names (SUFFA) stay as they are.

Keep placeholders such as `{title}`, `{count}` and `{fields}` unchanged. Keep the ICU `plural` structure: translate only the text inside it. Keep tags such as `<em>…</em>` around the words they highlight (in `site.home.title`, the phrase shown in the blue-green gradient).

## messages/ml/common.json (41)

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

## messages/ml/site.json (116)

| Key                                | English                                                                                                                                                                                                                                                                            |
| ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `site.skipToContent`               | Skip to content                                                                                                                                                                                                                                                                    |
| `site.topBar.runBy`                | A project of ADSA, the Alathurpadi Dars Students Association                                                                                                                                                                                                                       |
| `site.topBar.mainSite`             | alathurpadidars.in                                                                                                                                                                                                                                                                 |
| `site.nav.label`                   | Main                                                                                                                                                                                                                                                                               |
| `site.nav.home`                    | Home                                                                                                                                                                                                                                                                               |
| `site.nav.courses`                 | Courses                                                                                                                                                                                                                                                                            |
| `site.nav.freeClasses`             | Free classes                                                                                                                                                                                                                                                                       |
| `site.nav.signIn`                  | Sign in                                                                                                                                                                                                                                                                            |
| `site.nav.register`                | Register                                                                                                                                                                                                                                                                           |
| `site.nav.myLearning`              | My learning                                                                                                                                                                                                                                                                        |
| `site.footer.about`                | SUFFA Online Dars brings the classes of Alathurpadi Dars online, for Malayalis everywhere.                                                                                                                                                                                         |
| `site.footer.explore`              | Explore                                                                                                                                                                                                                                                                            |
| `site.footer.account`              | Your account                                                                                                                                                                                                                                                                       |
| `site.footer.runBy`                | Run by                                                                                                                                                                                                                                                                             |
| `site.footer.adsa`                 | ADSA, Alathurpadi Dars Students Association                                                                                                                                                                                                                                        |
| `site.footer.dars`                 | Alathurpadi Dars, Melmuri, Malappuram                                                                                                                                                                                                                                              |
| `site.footer.mainSite`             | Visit alathurpadidars.in                                                                                                                                                                                                                                                           |
| `site.footer.rights`               | © {year} ADSA. All rights reserved.                                                                                                                                                                                                                                                |
| `site.home.eyebrow`                | Alathurpadi Dars, online                                                                                                                                                                                                                                                           |
| `site.home.title`                  | Learn the dars kitabs from recognised asatid, <em>wherever you live</em>                                                                                                                                                                                                           |
| `site.home.lead`                   | SUFFA Online Dars is the online dars of Alathurpadi Dars: structured courses with recorded and live classes, notes and doubt clearing, for Malayalis in Kerala, the Gulf and everywhere else.                                                                                      |
| `site.home.ctaCourses`             | See the courses                                                                                                                                                                                                                                                                    |
| `site.home.ctaFree`                | Watch free classes                                                                                                                                                                                                                                                                 |
| `site.home.highlights.label`       | At a glance                                                                                                                                                                                                                                                                        |
| `site.home.highlights.tracks`      | Separate men's and women's tracks                                                                                                                                                                                                                                                  |
| `site.home.highlights.recorded`    | Recorded classes you can watch at any time                                                                                                                                                                                                                                         |
| `site.home.highlights.doubts`      | Doubts answered by the asatid                                                                                                                                                                                                                                                      |
| `site.home.about.title`            | What SUFFA Online Dars is                                                                                                                                                                                                                                                          |
| `site.home.about.lead`             | Thousands of Malayalis want to study the classical dars kitabs the traditional way: with an ustad, line by line. Work, life abroad and family duties keep most of them from a residential dars. SUFFA brings the dars to them.                                                     |
| `site.home.about.structured.title` | A real syllabus                                                                                                                                                                                                                                                                    |
| `site.home.about.structured.body`  | Courses follow the dars curriculum, subject by subject, with notes for every class.                                                                                                                                                                                                |
| `site.home.about.asatid.title`     | Recognised asatid                                                                                                                                                                                                                                                                  |
| `site.home.about.asatid.body`      | Classes are taught by asatid of Alathurpadi Dars, in the Samastha tradition.                                                                                                                                                                                                       |
| `site.home.about.anywhere.title`   | Wherever you are                                                                                                                                                                                                                                                                   |
| `site.home.about.anywhere.body`    | Watch on the website or the app, in Kerala, the Gulf or anywhere else.                                                                                                                                                                                                             |
| `site.home.about.doubts.title`     | Ask your doubts                                                                                                                                                                                                                                                                    |
| `site.home.about.doubts.body`      | Ask about any class you study. The asatid answer, and you can ask without showing your name.                                                                                                                                                                                       |
| `site.home.how.title`              | How it works                                                                                                                                                                                                                                                                       |
| `site.home.how.account.title`      | Create a free account                                                                                                                                                                                                                                                              |
| `site.home.how.account.body`       | Sign in with a code on WhatsApp, SMS or email. No password to remember.                                                                                                                                                                                                            |
| `site.home.how.free.title`         | Start with free classes                                                                                                                                                                                                                                                            |
| `site.home.how.free.body`          | Free classes are open to everyone with an account.                                                                                                                                                                                                                                 |
| `site.home.how.course.title`       | Join a course                                                                                                                                                                                                                                                                      |
| `site.home.how.course.body`        | Apply for the men's or women's track and study the full syllabus.                                                                                                                                                                                                                  |
| `site.home.how.learn.title`        | Learn and ask                                                                                                                                                                                                                                                                      |
| `site.home.how.learn.body`         | Watch the classes, read the notes and ask your doubts.                                                                                                                                                                                                                             |
| `site.home.courses.title`          | Courses                                                                                                                                                                                                                                                                            |
| `site.home.courses.body`           | Full dars courses, and free series open to everyone.                                                                                                                                                                                                                               |
| `site.home.courses.all`            | All courses                                                                                                                                                                                                                                                                        |
| `site.home.free.title`             | Free classes                                                                                                                                                                                                                                                                       |
| `site.home.free.body`              | Watch these with a free account.                                                                                                                                                                                                                                                   |
| `site.home.free.all`               | All free classes                                                                                                                                                                                                                                                                   |
| `site.home.free.empty`             | No free classes are published yet.                                                                                                                                                                                                                                                 |
| `site.home.runBy.title`            | Who runs SUFFA                                                                                                                                                                                                                                                                     |
| `site.home.runBy.body`             | SUFFA Online Dars is run by ADSA, the Alathurpadi Dars Students Association. Alathurpadi Dars, in Melmuri, Malappuram, is the academic authority, and the curriculum follows the tradition of Samastha Kerala Jam'iyyat al-Ulama. Students of the dars build and run the platform. |
| `site.home.runBy.link`             | Visit alathurpadidars.in                                                                                                                                                                                                                                                           |
| `site.home.join.title`             | Start with a free account                                                                                                                                                                                                                                                          |
| `site.home.join.body`              | Watch the free classes today, and apply for a course when admissions open.                                                                                                                                                                                                         |
| `site.home.join.register`          | Register                                                                                                                                                                                                                                                                           |
| `site.home.join.signIn`            | I already have an account                                                                                                                                                                                                                                                          |
| `site.home.join.soon`              | Registration opens soon.                                                                                                                                                                                                                                                           |
| `site.courses.title`               | Courses                                                                                                                                                                                                                                                                            |
| `site.courses.description`         | Choose a course for your track. Free courses are open to everyone.                                                                                                                                                                                                                 |
| `site.courses.loading`             | Loading courses…                                                                                                                                                                                                                                                                   |
| `site.courses.loadError`           | Courses could not be loaded.                                                                                                                                                                                                                                                       |
| `site.courses.empty`               | No courses are open yet.                                                                                                                                                                                                                                                           |
| `site.courses.view`                | View course                                                                                                                                                                                                                                                                        |
| `site.courses.viewLabel`           | View {title}                                                                                                                                                                                                                                                                       |
| `site.courses.starts`              | Starts {date}                                                                                                                                                                                                                                                                      |
| `site.courses.duration`            | Duration: {duration}                                                                                                                                                                                                                                                               |
| `site.courses.subjects`            | Subjects                                                                                                                                                                                                                                                                           |
| `site.courses.audience`            | For                                                                                                                                                                                                                                                                                |
| `site.course.back`                 | All courses                                                                                                                                                                                                                                                                        |
| `site.course.loading`              | Loading course…                                                                                                                                                                                                                                                                    |
| `site.course.notFoundTitle`        | Course not found                                                                                                                                                                                                                                                                   |
| `site.course.notFoundBody`         | The link may be wrong, or the course is no longer offered.                                                                                                                                                                                                                         |
| `site.course.fee`                  | Fee                                                                                                                                                                                                                                                                                |
| `site.course.starts`               | Starts                                                                                                                                                                                                                                                                             |
| `site.course.duration`             | Duration                                                                                                                                                                                                                                                                           |
| `site.course.audience`             | For                                                                                                                                                                                                                                                                                |
| `site.course.notDecided`           | To be announced                                                                                                                                                                                                                                                                    |
| `site.course.subjectsTitle`        | What you study                                                                                                                                                                                                                                                                     |
| `site.course.applyTitle`           | Join this course                                                                                                                                                                                                                                                                   |
| `site.course.applyFree`            | Join for free                                                                                                                                                                                                                                                                      |
| `site.course.apply`                | Apply                                                                                                                                                                                                                                                                              |
| `site.course.applying`             | Sending…                                                                                                                                                                                                                                                                           |
| `site.course.signInToApply`        | Sign in to apply                                                                                                                                                                                                                                                                   |
| `site.course.signInHint`           | A free account is enough. New here? Signing in creates one.                                                                                                                                                                                                                        |
| `site.course.admissionsSoon`       | Admissions open soon.                                                                                                                                                                                                                                                              |
| `site.course.joinedTitle`          | You have joined this course                                                                                                                                                                                                                                                        |
| `site.course.joinedBody`           | Its classes are in My learning.                                                                                                                                                                                                                                                    |
| `site.course.appliedTitle`         | Application received                                                                                                                                                                                                                                                               |
| `site.course.appliedBody`          | Payment opens when the fee is announced. We will let you know.                                                                                                                                                                                                                     |
| `site.course.alreadyTitle`         | You are already in this course                                                                                                                                                                                                                                                     |
| `site.course.wrongTrackTitle`      | This course is for another track                                                                                                                                                                                                                                                   |
| `site.course.wrongTrackBody`       | Men's and women's classes are separate. Choose a course for your track.                                                                                                                                                                                                            |
| `site.course.failedTitle`          | That did not work                                                                                                                                                                                                                                                                  |
| `site.course.failedBody`           | Please try again in a moment.                                                                                                                                                                                                                                                      |
| `site.course.openLearning`         | Open My learning                                                                                                                                                                                                                                                                   |
| `site.freeClasses.title`           | Free classes                                                                                                                                                                                                                                                                       |
| `site.freeClasses.description`     | Open to anyone with a free account. Sign in to watch.                                                                                                                                                                                                                              |
| `site.freeClasses.loading`         | Loading free classes…                                                                                                                                                                                                                                                              |
| `site.freeClasses.loadError`       | Free classes could not be loaded.                                                                                                                                                                                                                                                  |
| `site.freeClasses.empty`           | No free classes are published yet.                                                                                                                                                                                                                                                 |
| `site.freeClasses.published`       | Published {date}                                                                                                                                                                                                                                                                   |
| `site.class.back`                  | Free classes                                                                                                                                                                                                                                                                       |
| `site.class.loading`               | Loading class…                                                                                                                                                                                                                                                                     |
| `site.class.notFoundTitle`         | Class not found                                                                                                                                                                                                                                                                    |
| `site.class.notFoundBody`          | It may have been removed, or the link is wrong.                                                                                                                                                                                                                                    |
| `site.class.signInToWatch`         | Sign in to watch                                                                                                                                                                                                                                                                   |
| `site.class.signInMessage`         | Sign in with a free account to watch this class.                                                                                                                                                                                                                                   |
| `site.class.enrolledMessage`       | This class is for students enrolled in its course.                                                                                                                                                                                                                                 |
| `site.class.watch`                 | Watch now                                                                                                                                                                                                                                                                          |
| `site.class.watchMessage`          | You are signed in. Open the class in My learning.                                                                                                                                                                                                                                  |
| `site.class.soonMessage`           | Watching opens when sign-in is ready.                                                                                                                                                                                                                                              |
| `site.class.subject`               | Subject                                                                                                                                                                                                                                                                            |

## messages/ml/auth.json (43)

| Key                         | English                                                                                                       |
| --------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `auth.meta.title`           | Sign in                                                                                                       |
| `auth.start.title`          | Sign in or register                                                                                           |
| `auth.start.registerTitle`  | Create your free account                                                                                      |
| `auth.start.body`           | We send you a 6-digit code. If you are new, your account is created when you sign in.                         |
| `auth.start.byPhone`        | Phone                                                                                                         |
| `auth.start.byEmail`        | Email                                                                                                         |
| `auth.start.methodLabel`    | Sign in with                                                                                                  |
| `auth.start.country`        | Country code                                                                                                  |
| `auth.start.phone`          | Mobile number                                                                                                 |
| `auth.start.phoneHint`      | Your WhatsApp number works best.                                                                              |
| `auth.start.email`          | Email address                                                                                                 |
| `auth.start.sendWhatsApp`   | Send code on WhatsApp                                                                                         |
| `auth.start.sendSms`        | Send code by SMS                                                                                              |
| `auth.start.sendEmail`      | Send code by email                                                                                            |
| `auth.start.sending`        | Sending…                                                                                                      |
| `auth.start.google`         | Continue with Google                                                                                          |
| `auth.start.googleSoon`     | Google sign-in is not available in this preview.                                                              |
| `auth.code.title`           | Enter the code                                                                                                |
| `auth.code.body`            | We sent a 6-digit code to {sentTo}.                                                                           |
| `auth.code.label`           | 6-digit code                                                                                                  |
| `auth.code.devHint`         | Development preview: no code is sent. Any 6 digits work.                                                      |
| `auth.code.verify`          | Continue                                                                                                      |
| `auth.code.verifying`       | Checking…                                                                                                     |
| `auth.code.change`          | Use another number or email                                                                                   |
| `auth.profile.title`        | Complete your profile                                                                                         |
| `auth.profile.body`         | This is your first time here. Tell us who you are.                                                            |
| `auth.profile.fullName`     | Full name                                                                                                     |
| `auth.profile.fullNameHint` | As it should appear on your certificate.                                                                      |
| `auth.profile.gender`       | Gender                                                                                                        |
| `auth.profile.genderHint`   | Men's and women's classes are separate. This decides your track, and only an admin can change it later.       |
| `auth.profile.country`      | Country you live in                                                                                           |
| `auth.profile.whatsapp`     | WhatsApp number                                                                                               |
| `auth.profile.whatsappHint` | Optional, with country code, for example +91 98765 43210. Leave empty if it is the number you signed in with. |
| `auth.profile.save`         | Create my account                                                                                             |
| `auth.profile.saving`       | Saving…                                                                                                       |
| `auth.errors.required`      | Please fill this in.                                                                                          |
| `auth.errors.invalid`       | This does not look right.                                                                                     |
| `auth.errors.invalid_phone` | Enter the number with its country code, digits only.                                                          |
| `auth.errors.invalid_email` | Enter an email address like name@example.com.                                                                 |
| `auth.errors.too_long`      | This is too long.                                                                                             |
| `auth.errors.code`          | That code is not right. Check it and try again.                                                               |
| `auth.errors.failedTitle`   | That did not work                                                                                             |
| `auth.errors.failedBody`    | Please try again in a moment.                                                                                 |

## messages/ml/learn.json (84)

| Key                          | English                                                                                              |
| ---------------------------- | ---------------------------------------------------------------------------------------------------- |
| `learn.meta.title`           | My learning                                                                                          |
| `learn.nav.label`            | Student sections                                                                                     |
| `learn.nav.learning`         | My learning                                                                                          |
| `learn.nav.doubts`           | My doubts                                                                                            |
| `learn.nav.profile`          | Profile                                                                                              |
| `learn.nav.courses`          | Courses                                                                                              |
| `learn.nav.signOut`          | Sign out                                                                                             |
| `learn.nav.signingOut`       | Signing out…                                                                                         |
| `learn.gate.checking`        | Checking your sign-in…                                                                               |
| `learn.gate.redirecting`     | Taking you to sign in…                                                                               |
| `learn.home.greeting`        | Welcome, {name}                                                                                      |
| `learn.home.lead`            | Your courses and the free classes open to you.                                                       |
| `learn.home.myCourses`       | My courses                                                                                           |
| `learn.home.noCoursesTitle`  | You have not joined a course yet                                                                     |
| `learn.home.noCoursesBody`   | Start with the free classes below, or choose a course for your track.                                |
| `learn.home.browseCourses`   | Browse courses                                                                                       |
| `learn.home.freeClasses`     | Free classes                                                                                         |
| `learn.home.noFreeClasses`   | No free classes are published yet.                                                                   |
| `learn.home.openCourse`      | Open course                                                                                          |
| `learn.home.openCourseLabel` | Open {title}                                                                                         |
| `learn.home.classCount`      | {count, plural, =0 {No classes published yet} one {# class} other {# classes}}                       |
| `learn.home.pendingTitle`    | Waiting for payment                                                                                  |
| `learn.home.pendingBody`     | Payment opens when the fee is announced. The classes open once it is paid.                           |
| `learn.course.back`          | My learning                                                                                          |
| `learn.course.notFoundTitle` | Course not found                                                                                     |
| `learn.course.notFoundBody`  | You are not in this course, or the link is wrong.                                                    |
| `learn.course.classes`       | Classes                                                                                              |
| `learn.course.noClasses`     | No classes are published in this course yet.                                                         |
| `learn.course.since`         | Joined {date}                                                                                        |
| `learn.classItem.locked`     | Locked                                                                                               |
| `learn.classItem.watch`      | Watch                                                                                                |
| `learn.classItem.watchLabel` | Watch {title}                                                                                        |
| `learn.lesson.back`          | My learning                                                                                          |
| `learn.lesson.loading`       | Loading class…                                                                                       |
| `learn.lesson.notFoundTitle` | Class not found                                                                                      |
| `learn.lesson.notFoundBody`  | It may have been removed, or the link is wrong.                                                      |
| `learn.lesson.lockedTitle`   | This class is locked                                                                                 |
| `learn.lesson.lockedBody`    | It is for students enrolled in its course.                                                           |
| `learn.lesson.seeCourses`    | See courses                                                                                          |
| `learn.lesson.playerSoon`    | Playback is not connected in this preview. The real player streams the class from the video service. |
| `learn.lesson.published`     | Published {date}                                                                                     |
| `learn.lesson.subject`       | Subject                                                                                              |
| `learn.lesson.doubtsTitle`   | Doubts on this class                                                                                 |
| `learn.lesson.doubtsEmpty`   | You have not asked anything on this class yet.                                                       |
| `learn.ask.title`            | Ask a doubt                                                                                          |
| `learn.ask.label`            | Your doubt                                                                                           |
| `learn.ask.hint`             | Ask about something in this class. Up to {max} characters.                                           |
| `learn.ask.anonymous`        | Ask without showing my name                                                                          |
| `learn.ask.anonymousHint`    | Your name is hidden from the teacher answering.                                                      |
| `learn.ask.submit`           | Send doubt                                                                                           |
| `learn.ask.sending`          | Sending…                                                                                             |
| `learn.ask.sentTitle`        | Doubt sent                                                                                           |
| `learn.ask.sentBody`         | You will see the answer here and in My doubts.                                                       |
| `learn.ask.failedTitle`      | Your doubt was not sent                                                                              |
| `learn.ask.failedBody`       | Please try again in a moment.                                                                        |
| `learn.ask.required`         | Write your doubt first.                                                                              |
| `learn.ask.tooLong`          | Your doubt is too long. Shorten it a little.                                                         |
| `learn.doubts.title`         | My doubts                                                                                            |
| `learn.doubts.description`   | Everything you have asked, with the answers.                                                         |
| `learn.doubts.loading`       | Loading your doubts…                                                                                 |
| `learn.doubts.loadError`     | Your doubts could not be loaded.                                                                     |
| `learn.doubts.empty`         | You have not asked any doubts yet. Open a class to ask one.                                          |
| `learn.doubts.asked`         | Asked {when}                                                                                         |
| `learn.doubts.anonymous`     | Asked without your name                                                                              |
| `learn.doubts.answerBy`      | Answered by {name}, {when}                                                                           |
| `learn.doubts.waiting`       | Waiting for an answer from the asatid.                                                               |
| `learn.doubts.openClass`     | Open class                                                                                           |
| `learn.profile.title`        | Profile                                                                                              |
| `learn.profile.description`  | Your details, courses and receipts.                                                                  |
| `learn.profile.details`      | Your details                                                                                         |
| `learn.profile.fullName`     | Name                                                                                                 |
| `learn.profile.track`        | Track                                                                                                |
| `learn.profile.phone`        | Phone                                                                                                |
| `learn.profile.whatsapp`     | WhatsApp                                                                                             |
| `learn.profile.email`        | Email                                                                                                |
| `learn.profile.country`      | Country                                                                                              |
| `learn.profile.notGiven`     | Not given                                                                                            |
| `learn.profile.changeHint`   | To change your name or track, contact the SUFFA office.                                              |
| `learn.profile.courses`      | My courses                                                                                           |
| `learn.profile.noCourses`    | You have not joined a course yet.                                                                    |
| `learn.profile.receipts`     | Receipts                                                                                             |
| `learn.profile.noReceipts`   | No payments yet.                                                                                     |
| `learn.profile.receiptNo`    | Receipt {number}                                                                                     |
| `learn.profile.paidOn`       | Paid {date}                                                                                          |

## messages/ml/admin.json (200)

| Key                                       | English                                                                                                                                      |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `admin.meta.title`                        | SUFFA Admin                                                                                                                                  |
| `admin.meta.pageTitle`                    | {page} \| SUFFA Admin                                                                                                                        |
| `admin.brand.area`                        | Admin                                                                                                                                        |
| `admin.skipToContent`                     | Skip to content                                                                                                                              |
| `admin.nav.label`                         | Admin sections                                                                                                                               |
| `admin.nav.overview`                      | Overview                                                                                                                                     |
| `admin.nav.classes`                       | Classes                                                                                                                                      |
| `admin.nav.students`                      | Students                                                                                                                                     |
| `admin.nav.payments`                      | Payments                                                                                                                                     |
| `admin.nav.doubts`                        | Doubts                                                                                                                                       |
| `admin.nav.website`                       | Open the website                                                                                                                             |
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
