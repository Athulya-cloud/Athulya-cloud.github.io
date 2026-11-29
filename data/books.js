// Books page text. Leave BOOKS_INTRO "" to show a placeholder.
window.BOOKS_INTRO = "";
window.BOOKS_CLOSING = "";   // "" = no closing line (DESIGN.md: no helper text)

// One list for every book. status: "reading" | "finished" | "want-to-read"
// Home "Currently" banner: the first "reading" book, then the 2 newest "finished" ones (same month: list order wins).
// finished: "YYYY" or "YYYY-MM" (newest first). cover: image in assets/books/, or "".
// link: where the cover and title go when clicked. Open Library pages for now;
//       swap in Goodreads or Amazon links if you prefer.
var OL = "https://openlibrary.org/works/";
window.BOOKS = [
  // Reading now
  { title: "Obviously Awesome", author: "April Dunford", status: "reading", cover: "assets/books/obviously-awesome.jpg", link: OL + "OL20873429W", note: "", finished: "" },
  { title: "The Mom Test", author: "Rob Fitzpatrick", status: "reading", cover: "assets/books/the-mom-test.jpg", link: OL + "OL23982116W", note: "", finished: "" },
  { title: "The Body Keeps the Score", author: "Bessel van der Kolk", status: "reading", cover: "assets/books/the-body-keeps-the-score.jpg", link: OL + "OL18147687W", note: "", finished: "" },

  // Finished
  { title: "Strangers", author: "Belle Burden", status: "finished", cover: "assets/books/strangers.jpg", link: OL + "OL45586669W", note: "", finished: "2026-11" },
  { title: "Mother Mary Comes to Me", author: "Arundhati Roy", status: "finished", cover: "assets/books/mother-mary-comes-to-me.jpg", link: OL + "OL42542753W", note: "", finished: "2026-11" },
  { title: "The Phoenix Project", author: "Gene Kim, Kevin Behr, George Spafford", status: "finished", cover: "assets/books/the-phoenix-project.jpg", link: OL + "OL16806686W", note: "", finished: "2026" },
  { title: "Tuesdays with Morrie", author: "Mitch Albom", status: "finished", cover: "assets/books/tuesdays-with-morrie.jpg", link: OL + "OL1822313W", note: "", finished: "2024" },
  { title: "Lighter", author: "Yung Pueblo", status: "finished", cover: "assets/books/lighter.jpg", link: OL + "OL28022727W", note: "", finished: "2022" },
  { title: "Many Lives, Many Masters", author: "Brian L. Weiss", status: "finished", cover: "assets/books/many-lives-many-masters.jpg", link: OL + "OL70780W", note: "", finished: "2018" },
  { title: "Through Time Into Healing", author: "Brian L. Weiss", status: "finished", cover: "assets/books/through-time-into-healing.jpg", link: OL + "OL70778W", note: "", finished: "2018" },
  { title: "Only Love Is Real", author: "Brian L. Weiss", status: "finished", cover: "assets/books/only-love-is-real.jpg", link: OL + "OL8136102W", note: "", finished: "2018" },
  { title: "The Silk Roads", author: "Peter Frankopan", status: "finished", cover: "assets/books/the-silk-roads.jpg", link: OL + "OL19666939W", note: "", finished: "2018" }
];
