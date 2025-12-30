import type { ReceiptData } from '@/types/printer';
import { formatCurrency } from '@/lib/utils';
import { dateTimeUtils } from '@/lib/utils/time';

const ESC = 0x1b;
const GS = 0x1d;
const LF = 0x0a;

class ESCPOSEncoder {
  private buffer: number[] = [];

  encode(): Uint8Array {
    return new Uint8Array(this.buffer);
  }

  initialize() {
    this.buffer.push(ESC, 0x40);
    return this;
  }

  text(text: string) {
    const encoder = new TextEncoder();
    const bytes = encoder.encode(text);
    this.buffer.push(...bytes);
    return this;
  }

  bold(enable: boolean = true) {
    this.buffer.push(ESC, 0x45, enable ? 0x01 : 0x00);
    return this;
  }

  align(align: 'left' | 'center' | 'right') {
    const alignMap = { left: 0x00, center: 0x01, right: 0x02 };
    this.buffer.push(ESC, 0x61, alignMap[align]);
    return this;
  }

  fontSize(width: number, height: number) {
    const size = (height << 4) | width;
    this.buffer.push(GS, 0x21, size);
    return this;
  }

  newLine() {
    this.buffer.push(LF);
    return this;
  }

  feed(lines: number) {
    this.buffer.push(ESC, 0x64, lines);
    return this;
  }

  cut(partial: boolean = false) {
    this.buffer.push(GS, 0x56, partial ? 0x01 : 0x00, 0x00);
    return this;
  }

  separator(length: number = 32) {
    this.text('-'.repeat(length)).newLine();
    return this;
  }

  wrapText(text: string, maxLength: number): string[] {
    const words = text.split(' ');
    const lines: string[] = [];
    let currentLine = '';

    for (const word of words) {
      if (currentLine.length + word.length + 1 <= maxLength) {
        currentLine += (currentLine ? ' ' : '') + word;
      } else {
        if (currentLine) {
          lines.push(currentLine);
        }
        currentLine = word;
      }
    }
    if (currentLine) {
      lines.push(currentLine);
    }

    return lines;
  }

  items(items: ReceiptData['items'], maxLength: number) {
    for (const item of items) {
      const qtyInfo = `(x ${item.quantity})`;
      const itemLabel = `${item.product_name} ${qtyInfo}`;

      const availableSpace =
        maxLength - formatCurrency(item.subtotal).length - 2;

      if (itemLabel.length <= availableSpace) {
        this.text(
          `${itemLabel.padEnd(availableSpace)} ${formatCurrency(item.subtotal)}`
        ).newLine();
      } else {
        const wrappedLines = this.wrapText(item.product_name, availableSpace);
        for (let i = 0; i < wrappedLines.length; i++) {
          if (i === wrappedLines.length - 1) {
            this.text(
              `${wrappedLines[i]} ${qtyInfo}`.padEnd(availableSpace)
            ).newLine();
          } else {
            this.text(wrappedLines[i]).newLine();
          }
        }
        this.text(
          ' '.repeat(availableSpace) + formatCurrency(item.subtotal)
        ).newLine();
      }
    }
    return this;
  }
}

function generateReceipt(data: ReceiptData): Uint8Array {
  const encoder = new ESCPOSEncoder();
  const maxLineLength = 32;

  encoder
    .initialize()
    .align('center')
    .bold(true)
    .fontSize(2, 2)
    .text('RESIMUKA RECEIPT')
    .newLine()
    .fontSize(1, 1)
    .bold(false)
    .text('Thank you for your purchase!')
    .feed(2)
    .align('left')
    .text(`Sale #: ${data.sale_number}`)
    .newLine()
    .text(`Customer: ${data.customer_name}`)
    .newLine()
    .text(`Date: ${dateTimeUtils.formatDateTime(data.created_at)}`)
    .newLine()
    .separator(maxLineLength)
    .bold(true)
    .text('Items Purchased')
    .newLine()
    .bold(false)
    .newLine()
    .items(data.items, maxLineLength)
    .newLine()
    .separator(maxLineLength)
    .text(`Subtotal: ${formatCurrency(data.subtotal)}`)
    .newLine();

  if (data.discount > 0) {
    encoder.text(`Discount: -${formatCurrency(data.discount)}`).newLine();
  }

  encoder
    .text(`Tax (11%): ${formatCurrency(data.tax)}`)
    .newLine()
    .separator(maxLineLength)
    .bold(true)
    .text(`Total: ${formatCurrency(data.total)}`)
    .newLine()
    .bold(false)
    .separator(maxLineLength)
    .text(`Cash Received: ${formatCurrency(data.payment_received)}`)
    .newLine()
    .text(`Change: ${formatCurrency(data.change_amount)}`)
    .feed(2)
    .align('center')
    .text('Please come again!')
    .feed(3)
    .cut(false);

  return encoder.encode();
}

export { ESCPOSEncoder, generateReceipt };
