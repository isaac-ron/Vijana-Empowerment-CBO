/** Shared image library for the public site. */
const BASE = 'https://images.unsplash.com/photo-';

export function imageSrc(id: string, w = 1200, q = 80): string {
  if (id.startsWith('/')) return id;
  if (id.startsWith('https://') || id.startsWith('http://')) {
    if (id.includes('cdn.sanity.io/images/')) {
      const sep = id.includes('?') ? '&' : '?';
      return `${id}${sep}w=${w}&q=${q}&auto=format&fit=max`;
    }
    return id;
  }
  return `${BASE}${id}?auto=format&fit=crop&w=${w}&q=${q}`;
}

export const IMG = {
  portrait: '/images/executive-director.jpg',
  computerTraining: '/images/computer-training.jpg',
  sewing: '/images/fashion-sewing.jpg',
  fashionMentoring: '/images/fashion-mentoring.jpg',
  fashionGarment: '/images/fashion-garment.jpg',
  fashionTrainee: '/images/fashion-trainee.jpg',
  sewingStock: '1558769132-cb1aea458c5e',
  salon: '1560066984-138dadb4c035', // salon / beauty therapy
  engine: '1486754735734-325b5831c3ad', // engine maintenance
  seedling: '1542601906990-b4d3fb778b09', // hands cupping a seedling (growth)
  handsClasp: '1600880292203-757bb62b4baf', // two hands clasped (mentorship)
  womanPro: '1573497019940-1c28c88b4f3e', // professional woman portrait
  manPro: '1607990281513-2c110a25bd8c', // man portrait
  communityGroup: '/images/community-meeting-group.jpg',
  womanLaptop: '1573496359142-b8d87734a5a2', // woman with laptop
  instr1: '1494790108377-be9c29b29330', // portrait
  instr2: '1438761681033-6461ffad8d80', // portrait
  instr3: '1500648767791-00dcc994a43e', // portrait
  instr4: '1472099645785-5658abf4ff4e', // portrait
  vocationalGroup: '/images/vocational-workshop-group.jpg',
  handshake: '1521791136064-7986c2920216', // handshake (partnership)
  meeting: '1517245386807-bb43f82c33c4', // planning at a table
  futureMakersGroup: '/images/future-makers-group.jpg',
  carenCherotich: '/images/caren-cherotich.jpg',
  phenyAdler: '/images/pheny-adler.jpg',
  antonyKarani: '/images/antony-karani.jpg',
  hildaNyangau: '/images/hilda-nyangau.jpg',
} as const;
