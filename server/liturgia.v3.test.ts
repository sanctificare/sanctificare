import { describe, expect, it } from "vitest";
import { parseLiturgyV3 } from "./liturgia";

const reading = (referencia: string, texto = "texto") => ({ referencia, titulo: "Leitura", texto });

describe("parseLiturgyV3", () => {
  it("usa a celebração principal e mapeia leituras pela ordem", () => {
    const parsed = parseLiturgyV3(
      {
        data: "24/12/2026",
        celebracoes: [
          {
            liturgia: "Missa da Manhã",
            cor: "Roxo",
            principal: false,
            leituras: [{ ordem: 1, tipo: "evangelho", opcoes: [reading("Lc 1,67-79")] }],
          },
          {
            liturgia: "Missa da Noite - Natal do Senhor",
            cor: "Branco",
            principal: true,
            oracoes: { coleta: "C", oferendas: "O", comunhao: "P" },
            antifonas: { entrada: "E", comunhao: "X" },
            leituras: [
              { ordem: 6, tipo: "evangelho", opcoes: [reading("Lc 2, 1-14")] },
              { ordem: 1, tipo: "extra", opcoes: [reading("", "Calendas")] },
              { ordem: 2, tipo: "leitura", opcoes: [reading("Is 9, 1-6")] },
              { ordem: 3, tipo: "salmo", opcoes: [{ referencia: "Sl 95(96), 1-3", refrao: "R", texto: "— a\n— b" }] },
              { ordem: 4, tipo: "leitura", opcoes: [reading("Tt 2, 11-14"), reading("Alternativa")] },
              { ordem: 5, tipo: "aclamacao", opcoes: [reading("Lc 2,10-11")] },
            ],
          },
        ],
      },
      "2026-12-24",
    );

    expect(parsed.celebration).toBe("Missa da Noite - Natal do Senhor");
    expect(parsed.color).toBe("Branco");
    expect(parsed.firstReading?.referencia).toBe("Is 9, 1-6");
    expect(parsed.psalm?.referencia).toBe("Sl 95(96), 1-3");
    expect(parsed.psalm?.refrao).toBe("R");
    expect(parsed.secondReading?.referencia).toBe("Tt 2, 11-14");
    expect(parsed.gospel?.referencia).toBe("Lc 2, 1-14");
    expect(parsed.prayers).toEqual({ coleta: "C", oferendas: "O", comunhao: "P" });
    expect(parsed.antiphons).toEqual({ entrada: "E", comunhao: "X" });
  });

  it("deixa a segunda leitura nula em dias de semana", () => {
    const parsed = parseLiturgyV3(
      {
        celebracoes: [
          {
            liturgia: "Feria",
            leituras: [
              { ordem: 1, tipo: "leitura", opcoes: [reading("1Jo 1,1-4")] },
              { ordem: 2, tipo: "evangelho", opcoes: [reading("Jo 20,2-8")] },
            ],
          },
        ],
      },
      "2026-12-27",
    );
    expect(parsed.secondReading).toBeNull();
    expect(parsed.psalm).toBeNull();
  });

  it("lança erro sem evangelho ou sem celebrações", () => {
    expect(() => parseLiturgyV3({ celebracoes: [] }, "2026-12-27")).toThrow();
    expect(() => parseLiturgyV3({ celebracoes: [{ leituras: [] }] }, "2026-12-27")).toThrow(/evangelho/);
  });
});
