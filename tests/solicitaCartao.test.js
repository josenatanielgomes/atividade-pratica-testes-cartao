// ==========================================
// IDENTIFICAÇÃO DO GRUPO
// ==========================================

// Informe o número do grupo:
const grupo = "GRUPO 16";

// Informe os nomes completos dos integrantes:
const integrantes = [
  "Gyan Carlos Mateus De Oliveira - Matrícula: 2025015339",
  "Ilma Rodrigues Vieira Azevedo - Matrícula: 2025015455",
  "José Nataniel Gomes Pereira - Matrícula: 2025015698",
  "Onofre Simião de Araújo - Matrícula: 2025015894",
  "Erislânio Jacó da Silva - Matrícula: 2025015203",
  "Francisco Jeferson Simplicio de Sousa - Matrícula: 2025015268"
];

console.log(`Executando testes do ${grupo}`);
console.log(`Integrantes: ${integrantes.join(", ")}`);

// ==========================================
// TESTES AUTOMATIZADOS
// ==========================================

const { solicitarCartao } = require("../src/solicitaCartao");
const { consultarInadimplencia } = require("../src/consultaCliente");

jest.mock("../src/consultaCliente", () => ({
  consultarInadimplencia: jest.fn()
}));

describe("Testes da função solicitarCartao", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("A. Validação da idade", () => {
    test("deve lançar exceção quando a idade for inferior a 18 anos", () => {
      expect(() => {
        solicitarCartao("Ana Paula", 17, "12345678900", 3000);
      }).toThrow("Idade inválida");
    });

    test("deve lançar exceção quando a idade não for um número inteiro", () => {
      expect(() => {
        solicitarCartao("Carlos Eduardo", 22.5, "12345678900", 3000);
      }).toThrow("Idade inválida");
    });

    test("não deve executar a consulta de inadimplência quando a idade for inválida", () => {
      expect(() => {
        solicitarCartao("Mariana Costa", 15, "12345678900", 2500);
      }).toThrow("Idade inválida");

      expect(consultarInadimplencia).not.toHaveBeenCalled();
    });

    test("deve permitir prosseguir com a análise quando a idade for igual a 18 anos", () => {
      consultarInadimplencia.mockReturnValue(false);

      const resultado = solicitarCartao(
        "Lucas Ferreira",
        18,
        "12345678900",
        2000
      );

      expect(consultarInadimplencia).toHaveBeenCalledTimes(1);
      expect(resultado.modalidade).toBe("Padrão");
      expect(resultado.motivo).toBe("Solicitação aprovada");
    });
  });

  describe("B. Consulta de inadimplência", () => {
    test("deve negar a solicitação quando o cliente estiver inadimplente", () => {
      consultarInadimplencia.mockReturnValue(true);

      const resultado = solicitarCartao(
        "Fernanda Lima",
        30,
        "11122233344",
        3500
      );

      expect(resultado.modalidade).toBe("Não aprovado");
      expect(resultado.limite).toBe(0);
      expect(resultado.motivo).toBe("Cliente possui inadimplência");
    });

    test("deve encaminhar o CPF informado corretamente para a função de consulta", () => {
      consultarInadimplencia.mockReturnValue(false);
      const cpfInformado = "98765432100";

      solicitarCartao("Roberto Alves", 40, cpfInformado, 2500);

      expect(consultarInadimplencia).toHaveBeenCalledWith(cpfInformado);
    });

    test("deve impedir a aprovação mesmo quando a renda permitir cartão Premium", () => {
      consultarInadimplencia.mockReturnValue(true);

      const resultado = solicitarCartao(
        "Juliana Martins",
        35,
        "55566677788",
        12000
      );

      expect(resultado.modalidade).toBe("Não aprovado");
      expect(resultado.limite).toBe(0);
      expect(resultado.motivo).toBe("Cliente possui inadimplência");
    });
  });

  describe("C. Análise da renda", () => {
    beforeEach(() => {
      consultarInadimplencia.mockReturnValue(false);
    });

    test("deve reprovar cliente adimplente com renda inferior a R$ 1.500", () => {
      const resultado = solicitarCartao(
        "Marcos Souza",
        28,
        "12312312312",
        1499.99
      );

      expect(resultado.modalidade).toBe("Não aprovado");
      expect(resultado.limite).toBe(0);
      expect(resultado.motivo).toBe("Renda insuficiente");
    });

    test("deve aprovar na modalidade Padrão com renda exatamente igual a R$ 1.500", () => {
      const resultado = solicitarCartao(
        "Patrícia Gomes",
        31,
        "32132132132",
        1500
      );

      expect(resultado.modalidade).toBe("Padrão");
      expect(resultado.limite).toBe(1500);
      expect(resultado.motivo).toBe("Solicitação aprovada");
    });

    test("deve aprovar na modalidade Padrão com renda de R$ 4.999,99", () => {
      const resultado = solicitarCartao(
        "Ricardo Nunes",
        29,
        "45645645645",
        4999.99
      );

      expect(resultado.modalidade).toBe("Padrão");
      expect(resultado.limite).toBe(1500);
      expect(resultado.motivo).toBe("Solicitação aprovada");
    });

    test("deve aprovar na modalidade Premium com renda exatamente igual a R$ 5.000", () => {
      const resultado = solicitarCartao(
        "Camila Rocha",
        33,
        "78978978978",
        5000
      );

      expect(resultado.modalidade).toBe("Premium");
      expect(resultado.limite).toBe(10000);
      expect(resultado.motivo).toBe("Solicitação aprovada");
    });

    test("deve aprovar na modalidade Premium com renda superior a R$ 5.000", () => {
      const resultado = solicitarCartao(
        "Gabriel Mendes",
        45,
        "98798798798",
        8500
      );

      expect(resultado.modalidade).toBe("Premium");
      expect(resultado.limite).toBe(10000);
      expect(resultado.motivo).toBe("Solicitação aprovada");
    });
  });

  describe("D. Retorno da função", () => {
    test("deve retornar um objeto contendo os campos nome, modalidade, limite e motivo", () => {
      consultarInadimplencia.mockReturnValue(false);

      const resultado = solicitarCartao(
        "Beatriz Castro",
        27,
        "14725836900",
        3000
      );

      expect(resultado).toHaveProperty("nome");
      expect(resultado).toHaveProperty("modalidade");
      expect(resultado).toHaveProperty("limite");
      expect(resultado).toHaveProperty("motivo");
    });

    test("deve remover os espaços em branco no início e no final do nome", () => {
      consultarInadimplencia.mockReturnValue(false);

      const resultado = solicitarCartao(
        "   Thiago Pereira   ",
        26,
        "36925814700",
        2200
      );

      expect(resultado.nome).toBe("Thiago Pereira");
    });
  });
});
