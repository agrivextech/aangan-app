import { columns, toAscii, wrap } from './text';

const ESC = 0x1b;
const GS = 0x1d;

export type PaperWidth = 58 | 80;
type Align = 'left' | 'center';
const ALIGN: Record<Align, number> = { left: 0, center: 1 };

export interface TextStyle {
  align?: Align;
  bold?: boolean;
  /** Double width and height. Halves the columns. */
  large?: boolean;
  /** Spaces before every wrapped line, for details under a line item. */
  indent?: number;
}

/** Characters per line on 80 mm and 58 mm rolls with the printer's usual font. */
const columnsFor = (paper: PaperWidth) => (paper === 58 ? 32 : 48);

/** Builds one document in the printer's own language: styled lines of plain text, then a cut. */
export class Receipt {
  private readonly bytes: number[] = [ESC, 0x40];
  private readonly width: number;

  constructor(paper: PaperWidth) {
    this.width = columnsFor(paper);
  }

  text(value: string, style: TextStyle = {}): this {
    const indent = ' '.repeat(style.indent ?? 0);
    this.style(style);
    for (const line of wrap(toAscii(value), this.room(style) - indent.length))
      this.raw(`${indent}${line}\n`);
    return this.style({});
  }

  /** A label on the left and a value pushed to the right edge. */
  pair(left: string, right: string, style: TextStyle = {}): this {
    this.style({ ...style, align: 'left' });
    for (const line of columns(toAscii(left), toAscii(right), this.room(style)))
      this.raw(`${line}\n`);
    return this.style({});
  }

  rule(): this {
    return this.raw(`${'-'.repeat(this.width)}\n`);
  }

  feed(lines = 1): this {
    return this.raw('\n'.repeat(lines));
  }

  /** Feeds past the tear bar and makes a partial cut. */
  cut(): this {
    this.bytes.push(GS, 0x56, 66, 3);
    return this;
  }

  toBytes(): Uint8Array {
    return Uint8Array.from(this.bytes);
  }

  private room({ large }: TextStyle): number {
    return large ? Math.floor(this.width / 2) : this.width;
  }

  private style({ align = 'left', bold = false, large = false }: TextStyle): this {
    this.bytes.push(ESC, 0x61, ALIGN[align]);
    this.bytes.push(ESC, 0x45, bold ? 1 : 0);
    this.bytes.push(GS, 0x21, large ? 0x11 : 0);
    return this;
  }

  private raw(text: string): this {
    for (const char of text) this.bytes.push(char.charCodeAt(0));
    return this;
  }
}
