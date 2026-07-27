import { MoviePreset } from "./types";

export const MOVIE_PRESETS: MoviePreset[] = [
  {
    title: "Oppenheimer",
    year: 2023,
    director: "Christopher Nolan",
    image: "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?auto=format&fit=crop&q=80&w=600",
    presetReview: "An absolute masterclass in tension, sound design, and historical drama. Cillian Murphy delivers a career-defining performance that is chillingly quiet yet thunderingly intense. The IMAX cinematography captures the heavy weight of scientific discovery and human conscience, while Ludwig Göransson's score acts as an unrelenting heartbeat. The screenplay's non-linear construction is flawless, building to an atomic crescendo that leaves you breathless. A monumental achievement in modern cinema."
  },
  {
    title: "The Room",
    year: 2003,
    director: "Tommy Wiseau",
    image: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&q=80&w=600",
    presetReview: "This is a spectacular disaster of incomprehensible proportions. The acting is so thoroughly wooden and bizarrely delivered that it transcends human logic. Subplots are introduced and immediately abandoned with absolutely zero explanation, the cinematography has several out-of-focus scenes, and the screenplay is a masterclass in how NOT to write dialog. Yet, there is an accidental comic genius that makes it impossible to look away. Absolute trash, but incredibly entertaining."
  },
  {
    title: "Dune: Part Two",
    year: 2024,
    director: "Denis Villeneuve",
    image: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&q=80&w=600",
    presetReview: "Visually, it is one of the most astonishing things ever committed to film. Greig Fraser's cinematography is awe-inspiring, framing Arrakis with a gargantuan, terrifying scale. Hans Zimmer's industrial score shakes your very bones. However, the pacing feels slightly rushed in the final act, squeezing massive political conspiracies and religious conversions into a hasty montage. The performances are solid, especially Austin Butler's menacing turn, but the emotional core sometimes gets buried beneath the sheer scale of the visual effects."
  },
  {
    title: "The Godfather",
    year: 1972,
    director: "Francis Ford Coppola",
    image: "https://images.unsplash.com/photo-1535498730771-e735b998cd64?auto=format&fit=crop&q=80&w=600",
    presetReview: "Coppola's magnum opus is a flawless representation of tragedy, corruption, and familial duty. Every single line of dialogue is memorable, and the pacing is perfectly measured as we witness Michael's slow, inevitable descent into darkness. Marlon Brando and Al Pacino deliver legendary performances under the moody, chiaroscuro lighting of Gordon Willis. It is not just a mob movie; it is a profound Shakespearean portrait of power."
  }
];

export const DEMO_BULK_REVIEWS = {
  positive: [
    "I was absolutely blown away! The cinematography was pristine and the actors gave it their all. Best film of the decade.",
    "A stunning visual triumph with deep emotional beats that left me crying in the theater. Chris Nolan does it again!",
    "Amazing performance by the lead! I loved every single second of the score. Highly recommend to everyone."
  ],
  mixed: [
    "It looked absolutely beautiful, but the pacing was sluggish and the plot felt messy in the middle.",
    "The acting was incredible, but the writing was so cliché and predictable. An average experience overall.",
    "Decent adaptation. Great music, but they left out way too many important details from the book."
  ],
  negative: [
    "A colossal waste of time. The script is terrible, and the editing is so choppy it gave me a headache.",
    "Unbelievably boring. I fell asleep twice. Zero chemistry between characters and awful CGI.",
    "Avoid at all costs. Terrible direction and flat performances. It completely ruined the franchise."
  ]
};
