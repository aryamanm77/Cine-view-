const hungama = 'https://www.bollywoodhungama.com/wp-content/uploads/';
const dneg = 'https://images.ctfassets.net/3sjsytt3tkv5/';

export const indianFilms = [
  {
    id: 'ramayana',
    title: 'Ramayana',
    subtitle: 'Part I',
    genre: 'Epic',
    secondary: 'Adventure',
    language: 'Hindi',
    languages: ['Hindi', 'Tamil', 'Telugu', 'Kannada', 'Malayalam'],
    minutes: 195,
    poster: hungama + '2024/04/Ramayana-3.jpg',
    backdrop:
      dneg +
      '19ecjCIC8xSWsedn5rbJCu/ffd5f80c3bbf57a018702c5cdd0d8085/DNEG-ReDefine_Wbsite-Banner_1920X1080.png?w=1600&fm=webp&q=83',
    status: 'now',
    format: 'IMAX',
    logline: 'Exiled from Ayodhya, Rama crosses into Lanka after Ravana takes Sita.',
    synopsis:
      'Nitesh Tiwari’s first chapter of the Ramayana follows Rama, Sita and Lakshmana into exile. When Ravana abducts Sita, Rama allies with Hanuman and sets out for Lanka. Ranbir Kapoor, Sai Pallavi and Yash lead the cast.',
    trailer: { youtube: 'lNaSdnz2I8g', source: 'https://www.dneg.com/our-work/ramayana' },
  },
  {
    id: 'eetha',
    title: 'Eetha',
    genre: 'Drama',
    secondary: 'Biography',
    language: 'Hindi',
    poster: hungama + '2026/02/Eetha-2026-poster.jpg',
    status: 'now',
    format: '2D',
    logline: 'A Lavani performer rises to prominence on the Marathi stage.',
    synopsis:
      'Shraddha Kapoor and Randeep Hooda star in Laxman Utekar’s drama about a woman whose life is transformed by Maharashtra’s Lavani performance tradition.',
    trailer: {
      youtube: 'nCa4BGy3MJ8',
      source:
        'https://www.bollywoodhungama.com/videos/movie-promos/eetha-official-trailer-shraddha-kapoor-randeep-hooda-dinesh-vijan-laxman-utekar/',
    },
  },
  {
    id: 'maatrubhumi',
    title: 'Maatrubhumi',
    genre: 'War',
    secondary: 'Drama',
    language: 'Hindi',
    poster: hungama + '2025/05/Maatrubhumi-poster-2026.jpg',
    status: 'now',
    format: '2D',
    logline: 'Indian soldiers face a confrontation in the Galwan Valley.',
    synopsis:
      'Apoorva Lakhia directs Salman Khan and Chitrangada Singh in a drama inspired by the Galwan Valley clash.',
    trailer: {
      youtube: 'fA8-gXDoAk8',
      source:
        'https://www.bollywoodhungama.com/videos/movie-promos/maatrubhumi-trailer-salman-khan-chitrangda-singh-apoorva-lakhia-4th-december-2026/',
    },
  },
  {
    id: 'drishyam-the-conclusion',
    title: 'Drishyam: The Conclusion',
    genre: 'Thriller',
    secondary: 'Crime',
    language: 'Hindi',
    poster: hungama + '2025/02/Drishyam-The-Conclusion-poster-2026.jpeg',
    status: 'now',
    format: '2D',
    logline: 'The case that Vijay Salgaonkar buried comes back to threaten his family.',
    synopsis:
      'Ajay Devgn, Tabu and Jaideep Ahlawat star in Abhishek Pathak’s final chapter of the Hindi Drishyam trilogy.',
    trailer: {
      youtube: 'fneuVQ7uO_w',
      source:
        'https://www.bollywoodhungama.com/videos/movie-promos/drishyam-the-conclusion-official-trailer-ajay-devgn-tabu-jaideep-ahlawat-abhishek-pathak-2-oct/',
    },
  },
  {
    id: 'gunmaaster-g9',
    title: 'Gunmaaster G9',
    genre: 'Action',
    secondary: 'Thriller',
    language: 'Hindi',
    poster: hungama + '2025/07/Gunmaaster-G9.jpeg',
    status: 'now',
    format: '2D',
    logline: 'Emraan Hashmi leads an action thriller from Aditya Datt.',
    synopsis:
      'The film reunites director Aditya Datt and Emraan Hashmi, with Genelia Deshmukh and Aparshakti Khurana also starring.',
    trailer: {
      youtube: 'uwL2o2GnCrg',
      source:
        'https://www.bollywoodhungama.com/videos/movie-promos/gunmaaster-g9-trailer-l-emraan-hashmi-l-genelia-deshmukh-l-aparshakti-khurana-l-deepak-mukut-l-aditya-d-l-aditya-datt/',
    },
  },
  {
    id: 'party-animals',
    title: 'Party Animals',
    genre: 'Comedy',
    secondary: 'Adventure',
    language: 'Hindi',
    poster: hungama + '2026/10/Party-Animals-1.jpeg',
    status: 'now',
    format: '2D',
    logline: 'A night out takes a group of friends well beyond their plans.',
    synopsis:
      'Ravi Chhabriya directs an ensemble comedy starring Viraj Ghelani, Arjun Tanwar and Pragati Nagpal.',
    trailer: {
      youtube: '0uQ_o8dlGNg',
      source:
        'https://www.bollywoodhungama.com/videos/movie-promos/party-animals-trailer-2-viraj-ghelani-arjun-tanwar-in-cinemas-20th-november/',
    },
  },
  {
    id: 'border-2',
    title: 'Border 2',
    genre: 'War',
    secondary: 'Action',
    language: 'Hindi',
    poster: hungama + '2024/05/Border2.jpg',
    status: 'now',
    format: '2D',
    logline: 'A new generation of soldiers fights across land, air and sea.',
    synopsis:
      'Anurag Singh directs Sunny Deol, Varun Dhawan, Diljit Dosanjh and Ahan Shetty in the follow-up to the 1997 war film.',
    trailer: {
      youtube: 'AZGfCK1yTTI',
      source:
        'https://www.bollywoodhungama.com/videos/movie-promos/border-2-trailer-sunny-deol-varun-dhawan-diljit-dosanjh-ahan-shetty-anurag-singh-jp-dutta-bhushan-kumar-23-jan-2026-2/',
    },
  },
  {
    id: 'ganesh-dust-to-stardust',
    title: 'Ganesh: Dust to Stardust',
    genre: 'Biography',
    secondary: 'Drama',
    language: 'Hindi',
    poster: hungama + '2026/09/Ganesh-Dust-To-Stardust.jpeg',
    status: 'now',
    year: 2026,
    format: '2D',
    logline: 'A dancer pursues a career against the odds.',
    synopsis: 'The film traces a journey from modest beginnings into the world of dance and choreography.',
    trailer: {
      youtube: '19ePvUtY-i4',
      source:
        'https://www.bollywoodhungama.com/videos/movie-promos/ganesh-dust-to-stardust-official-trailer-ganesh-acharya/',
    },
  },
  {
    id: 'king',
    title: 'King',
    genre: 'Action',
    secondary: 'Thriller',
    language: 'Hindi',
    poster: hungama + '2025/11/King-01.jpg',
    backdrop: 'https://assets-in.bmscdn.com/discovery-catalog/events/et00436755-yaudkjgtmk-landscape.jpg',
    status: 'upcoming',
    release: '24 December 2026',
    releaseDate: '2026-12-24',
    format: '2D',
    logline: 'Shah Rukh Khan leads Siddharth Anand’s action thriller.',
    synopsis:
      'Shah Rukh Khan, Suhana Khan and Deepika Padukone star in the action film from Red Chillies Entertainment and Marflix Pictures.',
    trailer: {
      youtube: 'M3mfut2RdHk',
      kind: 'Announcement',
      source:
        'https://www.bollywoodhungama.com/videos/movie-promos/king-date-announcement-shah-rukh-khan-siddharth-anand/',
    },
  },
];
