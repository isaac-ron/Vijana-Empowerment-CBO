import type { Metadata } from 'next';
import ProgramDetail from '@/components/programs/ProgramDetail';
import ProgramEnrollmentForm from '@/components/forms/ProgramEnrollmentForm';
import { IMG } from '@/lib/images';
import { getProgramBySlug } from '@/lib/sanity';
import { pageMetadata, ogImg } from '@/lib/seo';

export const metadata: Metadata = pageMetadata({
  title: 'Vijana Digital Hub — Computer Training',
  description:
    'MS Office, digital literacy, data entry, graphic design, web development, and digital marketing, opening up local employment and the global gig economy.',
  path: '/programs/computer-training/',
  image: ogImg(IMG.computerTraining),
});

export default async function DigitalHubPage() {
  const cms = await getProgramBySlug('computer-training');

  return (
    <main>
      <ProgramDetail
        tag={cms?.tag || 'ICT'}
        title={cms?.title || 'Vijana Digital Hub'}
        enrollmentOpen={cms?.enrollmentOpen}
        lede={
          cms?.lede ||
          'The skills behind remote work and online income, taught on equipment many trainees have never owned. From first login to first paid client, the Digital Hub opens the door to the global gig economy.'
        }
        heroImg={cms?.heroImageUrl || IMG.computerTraining}
        heroAlt={cms?.heroImageAlt || 'A trainee practising computer skills at a desktop'}
        modulesIntro={cms?.modulesIntro || 'Skills the gig economy pays for.'}
        modules={
          cms?.modules?.length
            ? cms.modules
            : [
                { icon: 'desktop_windows', title: 'Digital literacy', body: 'Computer basics, MS Office, email, and data entry that employers expect on day one.' },
                { icon: 'code', title: 'Web development', body: 'Build and deploy real websites, the foundation of freelance and agency work.' },
                { icon: 'palette', title: 'Graphic design', body: 'Logos, social graphics, and layouts using industry-standard tools.' },
                { icon: 'campaign', title: 'Digital marketing', body: 'Social media, content, and ads that turn a skill into recurring online income.' },
              ]
        }
        stats={
          cms?.stats?.length
            ? cms.stats
            : [
                { val: '80%', label: 'Remote-work ready' },
                { val: '9mo', label: 'Course length' },
                { val: '20–30', label: 'Cohort size' },
                { val: 'Lab', label: 'Hands-on equipped lab' },
              ]
        }
        galleryImg={cms?.galleryImageUrl || IMG.computerTraining}
        galleryAlt={cms?.galleryImageAlt || 'A trainee practising computer skills at a desktop'}
        pathways={[
          { icon: 'work_history', title: 'Client-ready portfolio', body: 'Every graduate leaves with live projects and a profile ready for freelance platforms.' },
          { icon: 'rocket_launch', title: 'Gig economy onramp', body: 'Coaching on bidding, pricing, and managing remote clients from Chepilat.' },
        ]}
      />
      <ProgramEnrollmentForm
        programName="Vijana Digital Hub"
        formTitle="Vijana Digital Hub enrollment"
        sectionHeading="Ready to go remote?"
        sectionLead="Apply for the next intake. Subsidized slots are reserved for school leavers, women, teenage mothers, orphans, and persons with disabilities. Evening cohorts available."
        steps={[
          { title: 'Submit application', body: 'Complete the inquiry form or visit our Chepilat hub with your National ID.' },
          { title: 'Quick assessment', body: 'A short readiness check. No prior computer experience required.' },
          { title: 'Begin training', body: 'Start on real machines alongside working developers and marketers.' },
        ]}
        interestOptions={
          cms?.interestOptions?.length
            ? cms.interestOptions
            : ['Digital Literacy & Data Entry', 'Web Development', 'Graphic Design', 'Digital Marketing']
        }
      />
    </main>
  );
}
