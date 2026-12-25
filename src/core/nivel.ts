/** Overall que um clube desta força pede. Serve também de régua: quem passa muito disso sobra em campo. */
export const exige = (forca: number) => Math.round(44 + (forca - 46) * 0.65);
