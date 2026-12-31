/** The people behind Voctan, in one line at the end of the About page. */
export type Founder = {
  name: string;
  /** the full address of their profile. With one, the name is a link and has the LinkedIn sign. */
  linkedin?: string;
};

export const FOUNDERS: Founder[] = [
  { name: "Hritik Kumar", linkedin: "https://www.linkedin.com/in/hritik-kumar-a369ba228" },
  { name: "Aryan Tyagi", linkedin: "https://www.linkedin.com/in/aryan-tyagi-702136313" },
  { name: "Aditya Singh", linkedin: "https://www.linkedin.com/in/aditya-singh-4aa4a5304" },
];
