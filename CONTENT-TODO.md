# Content to confirm with Jake

The site is written to read as finished. These are the items Jake should check before launch. Each one that shows on a page carries a small "To confirm" note.

## Facts from the 2023 public webinar
- [ ] Pilot began at UnityPoint Health in 2019 and resumed after COVID in 2021. (For Hospitals, About)
- [ ] 2022 at UnityPoint Health – Meriter: 17 volunteers, 927 hours, 336 visits, about 36 patients a week. (For Hospitals)
- [ ] Henry Ford West Bloomfield Hospital (MI) launched in January 2023. (For Hospitals, Volunteer, About)
- [ ] OK to name UnityPoint Health – Meriter and Henry Ford West Bloomfield Hospital.

## Images
- [ ] Hero photo on Home is a still from UnityPoint Health's film (a volunteer knocking on a patient's door). Confirm UnityPoint is happy for it to be used, or supply a program photo. Jake can swap it in Pages CMS (Home page, Top of the page, Background photo). The still is low resolution; a real photo of at least 1600px wide would look sharper.
- [ ] Any other real program photos (no identifiable patients).
- [ ] The film as a video file (MP4). With it, the home page can play the film behind the headline under the same red treatment. Put the file in `public/` and set `HERO_VIDEO` in `src/config.ts`. Ask UnityPoint Health or Jake for it; it cannot be taken from YouTube.
- [ ] A sharper thumbnail for the film. The only still YouTube offers is 640px wide, and it is the same frame as the hero photo. Jake can swap it in Pages CMS (Site settings, The film).

## Copy drafted from the brief (check the wording is true)
- [ ] For Hospitals FAQ: cost, staff time, infection control, which units, supervision.
- [ ] For Hospitals timeline: recruit, train, launch, ongoing support.
- [ ] Volunteer: "Who it is for", including "No musical skill needed".
- [ ] Volunteer: current locations. The page names the two hospitals above and asks visitors for their area.
- [ ] The model as the site now states it: a hospital asks for the program, Healing Beats trains every volunteer, and volunteers join at a hospital that has it. (Home, For Hospitals, Volunteer)
- [ ] About: Jake's founder story.
- [ ] Testimonials are told as short stories around the exact quoted words. Supply the full original wording if you want longer quotes.

## Settings to fill in
- [ ] Form address (Pages CMS: Site settings): the Formspree form URL. Until then the forms show a "not switched on yet" message and offer email.
- [ ] Online giving (Pages CMS: Site settings): pick Zeffy, Givebutter, Donorbox or PayPal Giving Fund and paste the link.
- [ ] `ALLOW_INDEXING` in `src/config.ts`: set to `true` at launch. It is `false` now so search engines skip the draft.

## Lists Jake can fill in through Pages CMS
- [ ] Partner hospitals (Lists, Partner hospitals): empty until each hospital agrees to be named. The list on For Hospitals stays hidden until one is added.
- [ ] The student story (Lists, Volunteer stories): add a first name and a photo if the volunteer agrees. It is anonymous now.
- [ ] More volunteer stories: a "More from our volunteers" section appears on the Volunteer page once there are two or more.
- [ ] Hospital questions (Lists, Hospital questions): the five answers were drafted from the brief; check the wording.

## Brand
- [ ] Approve the new logo mark (a record with a speech-bubble tail). File: `src/components/Logo.astro`.
