import { inserir, selecionar, selecionarTabelas } from "./crud.js";

// inserir("usuario", {
//   nome: "Pedro",
//   sobrenome: "Almeida",
// });

await selecionarTabelas();

selecionar({tabela: 'usuario', one: false, id: 2});
