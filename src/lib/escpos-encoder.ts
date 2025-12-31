interface ReceiptItem {
  product_name: string;
  quantity: number;
  subtotal: number;
}

interface ReceiptData {
  sale_number: string;
  customer_name: string;
  created_at: string;
  items: ReceiptItem[];
  subtotal: number;
  discount: number;
  tax: number;
  tax_rate: number;
  total: number;
  payment_received: number;
  change_amount: number;
}

// ESC/POS Commands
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

  align(alignment: 'left' | 'center' | 'right') {
    const alignmentMap = { left: 0, center: 1, right: 2 };
    this.buffer.push(ESC, 0x61, alignmentMap[alignment]);
    return this;
  }

  bold(enabled: boolean) {
    this.buffer.push(ESC, 0x45, enabled ? 1 : 0);
    return this;
  }

  fontSize(width: number, height: number) {
    // Width and height: 1-8, encoded as 0-7
    const size = ((width - 1) << 4) | (height - 1);
    this.buffer.push(GS, 0x21, size);
    return this;
  }

  text(str: string) {
    const encoder = new TextEncoder();
    const bytes = encoder.encode(str);
    this.buffer.push(...Array.from(bytes));
    return this;
  }

  newLine() {
    this.buffer.push(LF);
    return this;
  }

  feed(lines: number) {
    for (let i = 0; i < lines; i++) {
      this.buffer.push(LF);
    }
    return this;
  }

  separator(length: number, char: string = '-') {
    this.text(char.repeat(length)).newLine();
    return this;
  }

  cut(partial: boolean = true) {
    this.buffer.push(GS, 0x56, partial ? 1 : 0);
    return this;
  }

  private wrapText(text: string, maxLength: number): string[] {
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
      const qtyInfo = `x${item.quantity}`;
      const priceStr = formatCurrency(item.subtotal);

      // Calculate available space for product name
      const availableSpace = maxLength - qtyInfo.length - priceStr.length - 2;

      // Wrap product name if needed
      const wrappedLines = this.wrapText(item.product_name, availableSpace);

      for (let i = 0; i < wrappedLines.length; i++) {
        if (i === 0) {
          // First line with quantity and price
          const line = wrappedLines[i].padEnd(availableSpace) + ' ' + qtyInfo;
          this.text(
            line.padEnd(maxLength - priceStr.length) + priceStr
          ).newLine();
        } else {
          // Subsequent lines (wrapped text only)
          this.text(wrappedLines[i]).newLine();
        }
      }
    }
    return this;
  }
}

function formatCurrency(amount: number): string {
  return 'Rp' + amount.toLocaleString('id-ID');
}

// Mock dateTimeUtils for the example
const dateTimeUtils = {
  formatDateTime: (date: string) => {
    const d = new Date(date);
    return d.toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  },
};

function generateReceipt(data: ReceiptData): Uint8Array {
  const encoder = new ESCPOSEncoder();
  const maxLineLength = 32;

  encoder
    .initialize()
    .align('center')
    .bold(true)
    .fontSize(1, 1) // Changed from 2,2 to 1,1 for normal size
    .text('RESIMUKA RECEIPT')
    .newLine()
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
    .separator(maxLineLength)
    .items(data.items, maxLineLength)
    .separator(maxLineLength)
    .text(`Subtotal: ${formatCurrency(data.subtotal)}`.padStart(maxLineLength))
    .newLine();

  if (data.discount > 0) {
    encoder
      .text(
        `Discount: -${formatCurrency(data.discount)}`.padStart(maxLineLength)
      )
      .newLine();
  }

  encoder
    .text(
      `Tax (${Math.round(data.tax_rate * 100)}%): ${formatCurrency(data.tax)}`.padStart(
        maxLineLength
      )
    )
    .newLine()
    .separator(maxLineLength)
    .bold(true)
    .text(`Total: ${formatCurrency(data.total)}`.padStart(maxLineLength))
    .newLine()
    .bold(false)
    .separator(maxLineLength)
    .text(
      `Cash: ${formatCurrency(data.payment_received)}`.padStart(maxLineLength)
    )
    .newLine()
    .text(
      `Change: ${formatCurrency(data.change_amount)}`.padStart(maxLineLength)
    )
    .feed(2)
    .align('center')
    .text('Please come again!')
    .feed(3)
    .cut(false);

  return encoder.encode();
}

export { ESCPOSEncoder, generateReceipt };
