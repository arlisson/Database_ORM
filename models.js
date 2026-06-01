const models = {
  usuario: {
    table: 'usuario',
    primaryKey: 'id',
    fields: {
      id: {
        column: 'id',
        insertable: false,
        updateable: false,
        selectable: true,
        filterable: true,
      },
      nome: {
        column: 'nome',
        insertable: true,
        updateable: true,
        selectable: true,
        filterable: true,
      },
      sobrenome: {
        column: 'sobrenome',
        insertable: true,
        updateable: true,
        selectable: true,
        filterable: true,
      },
    },
  },
  endereco: {
    table: 'endereco',
    primaryKey: 'id',
    fields: {
      id: {
        column: 'id',
        insertable: false,
        updateable: false,
        selectable: true,
        filterable: true,
      },
      rua: {
        column: 'rua',
        insertable: true,
        updateable: true,
        selectable: true,
        filterable: true,
      },
    },
  },
};

module.exports = models;
