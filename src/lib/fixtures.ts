
import type { RecipeInput } from "../types/recipe";

export const FIXTURES: RecipeInput[] = [
  {
    title: "Tarte aux pommes",
    ingredients: [
      { name: "pâte brisée", quantity: "1" },
      { name: "pommes", quantity: "4" },
      { name: "sucre", quantity: "80g" },
      { name: "beurre", quantity: "30g" },
      { name: "cannelle", quantity: "1 c.à.c" },
    ],
    blocks: [
      {
        id: "0",
        type: "text",
        value: "Préchauffer le four à 180°C. Étaler la pâte dans un moule à tarte et piquer le fond avec une fourchette.",
      },
      {
        id: "1",
        type: "text",
        value: "Éplucher et couper les pommes en fines lamelles. Les disposer harmonieusement sur la pâte.",
      },
      {
        id: "2",
        type: "text",
        value: "Saupoudrer de sucre et de cannelle, puis déposer des petits morceaux de beurre sur les pommes. Enfourner 40 minutes.",
      },
    ],
    customOrder: 0
  },
  {
    title: "Poulet rôti aux herbes",
    ingredients: [
      { name: "poulet entier", quantity: "1.5kg" },
      { name: "ail", quantity: "4 gousses" },
      { name: "romarin", quantity: "2 branches" },
      { name: "thym", quantity: "3 branches" },
      { name: "huile d'olive", quantity: "3 c.à.s" },
      { name: "sel, poivre" },
    ],
    blocks: [
      {
        id: "0",
        type: "text",
        value: "Préchauffer le four à 200°C. Frotter le poulet avec l'huile d'olive, saler et poivrer généreusement.",
      },
      {
        id: "1",
        type: "text",
        value: "Glisser l'ail écrasé et les herbes sous la peau et dans la cavité. Ficeler les cuisses.",
      },
      {
        id: "2",
        type: "text",
        value: "Enfourner 1h15 en arrosant toutes les 20 minutes avec le jus de cuisson. Laisser reposer 10 minutes avant de découper.",
      },
    ],
    customOrder: 1000
  },
  {
    title: "Soupe de lentilles corail",
    ingredients: [
      { name: "lentilles corail", quantity: "300g" },
      { name: "oignon", quantity: "1" },
      { name: "carotte", quantity: "2" },
      { name: "cumin", quantity: "1 c.à.c" },
      { name: "curcuma", quantity: "1/2 c.à.c" },
      { name: "bouillon de légumes", quantity: "1L" },
      { name: "huile d'olive", quantity: "2 c.à.s" },
    ],
    blocks: [
      {
        id: "0",
        type: "text",
        value: "Faire revenir l'oignon émincé dans l'huile d'olive jusqu'à ce qu'il soit translucide. Ajouter les carottes en rondelles, le cumin et le curcuma. Faire revenir 2 minutes.",
      },
      {
        id: "1",
        type: "text",
        value: "Ajouter les lentilles rincées et le bouillon. Porter à ébullition puis cuire à feu doux 25 minutes.",
      },
      {
        id: "2",
        type: "text",
        value: "Mixer jusqu'à obtenir une soupe lisse. Ajuster l'assaisonnement. Servir avec un filet d'huile d'olive.",
      },
    ],
    customOrder: 2000
  },
  {
    title: "Ratatouille",
    ingredients: [
      { name: "aubergine", quantity: "2" },
      { name: "courgette", quantity: "3" },
      { name: "poivron rouge", quantity: "2" },
      { name: "tomates", quantity: "4" },
      { name: "oignon", quantity: "2" },
      { name: "ail", quantity: "3 gousses" },
      { name: "herbes de Provence", quantity: "1 c.à.s" },
      { name: "huile d'olive", quantity: "5 c.à.s" },
    ],
    blocks: [
      {
        id: "0",
        type: "text",
        value: "Couper tous les légumes en dés de taille homogène (environ 2cm). Faire revenir séparément l'aubergine, la courgette et les poivrons dans l'huile — 5 minutes chacun.",
      },
      {
        id: "1",
        type: "text",
        value: "Dans la même casserole, faire fondre les oignons avec l'ail. Ajouter les tomates concassées et les herbes. Cuire 10 minutes.",
      },
      {
        id: "2",
        type: "text",
        value: "Rassembler tous les légumes dans la casserole. Couvrir et mijoter à feu doux 30 minutes en remuant de temps en temps. Meilleure réchauffée le lendemain.",
      },
    ],
    customOrder: 3000
  },
  {
    title: "Crème brûlée",
    ingredients: [
      { name: "crème liquide entière", quantity: "500ml" },
      { name: "jaunes d'œufs", quantity: "5" },
      { name: "sucre", quantity: "80g" },
      { name: "gousse de vanille", quantity: "1" },
      { name: "cassonade pour caraméliser", quantity: "4 c.à.s" },
    ],
    blocks: [
      {
        id: "0",
        type: "text",
        value: "Préchauffer le four à 150°C. Fendre la gousse de vanille et chauffer la crème avec les graines de vanille jusqu'à frémissement.",
      },
      {
        id: "1",
        type: "text",
        value: "Fouetter les jaunes avec le sucre jusqu'à blanchiment. Verser la crème chaude dessus en filet, sans cesser de fouetter.",
      },
      {
        id: "2",
        type: "text",
        value: "Répartir dans des ramequins. Cuire au bain-marie 35 minutes. Laisser refroidir, puis réfrigérer au moins 2h. Au moment de servir, saupoudrer de cassonade et caraméliser au chalumeau.",
      },
    ],
    customOrder: 4000
  },
];