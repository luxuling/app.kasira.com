import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
} from '@react-pdf/renderer';
import { formatCurrency } from '@/lib/utils';
import type { SaleItem } from '@/types/transaction';
import { dateTimeUtils } from '@/lib/utils/time';

Font.register({
  family: 'Helvetica',
  fonts: [
    {
      src: '/fonts/Helvetica.ttf',
      fontWeight: 400,
    },
    {
      src: '/fonts/Helvetica-Bold.ttf',
      fontWeight: 700,
    },
  ],
});

const styles = StyleSheet.create({
  page: {
    padding: 30,
    fontSize: 11,
    fontFamily: 'Helvetica',
  },
  header: {
    textAlign: 'center',
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#666',
  },
  section: {
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  row: {
    display: 'flex',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  rowLabel: {
    color: '#666',
  },
  rowValue: {
    fontWeight: 'bold',
  },
  itemsTable: {
    marginBottom: 15,
  },
  itemRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  itemDetails: {
    flex: 1,
  },
  itemName: {
    fontSize: 11,
    marginBottom: 2,
  },
  itemQty: {
    fontSize: 10,
    color: '#666',
  },
  itemPrice: {
    fontSize: 11,
    fontWeight: 'bold',
    textAlign: 'right',
  },
  divider: {
    borderBottom: '1 solid #e5e5e5',
    marginVertical: 10,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 5,
  },
  totalLabel: {
    fontWeight: 'bold',
  },
  totalValue: {
    fontWeight: 'bold',
  },
  discount: {
    color: '#dc2626',
  },
  change: {
    color: '#16a34a',
  },
  footer: {
    textAlign: 'center',
    marginTop: 30,
    fontSize: 12,
  },
});

interface ReceiptDocumentProps {
  data: {
    sale_number: string;
    customer_name: string | null;
    items: SaleItem[];
    subtotal: number;
    tax: number;
    tax_rate: number;
    discount: number;
    total: number;
    payment_received: number;
    change_amount: number;
    created_at: string;
  };
}

export function ReceiptDocument({ data }: ReceiptDocumentProps) {
  return (
    <Document>
      <Page size="A5" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>RESIMUKA RECEIPT</Text>
          <Text style={styles.headerSubtitle}>
            Thank you for your purchase!
          </Text>
        </View>

        <View style={styles.section}>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Sale #:</Text>
            <Text style={styles.rowValue}>{data.sale_number}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Customer:</Text>
            <Text style={styles.rowValue}>{data.customer_name || 'N/A'}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.rowLabel}>Date:</Text>
            <Text style={styles.rowValue}>
              {dateTimeUtils.formatDateTime(data.created_at)}
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Items Purchased</Text>
          <View style={styles.itemsTable}>
            {data.items.map((item) => (
              <View key={item.id} style={styles.itemRow}>
                <View style={styles.itemDetails}>
                  <Text style={styles.itemName}>{item.product_name}</Text>
                  <Text style={styles.itemQty}>x {item.quantity}</Text>
                </View>
                <Text style={styles.itemPrice}>
                  {formatCurrency(item.subtotal)}
                </Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.section}>
          <View style={styles.totalRow}>
            <Text>Subtotal:</Text>
            <Text>{formatCurrency(data.subtotal)}</Text>
          </View>
          {data.discount > 0 && (
            <View style={styles.totalRow}>
              <Text>Discount:</Text>
              <Text style={styles.discount}>
                -{formatCurrency(data.discount)}
              </Text>
            </View>
          )}
          <View style={styles.totalRow}>
            <Text>Tax ({Math.round(data.tax_rate * 100)}%):</Text>
            <Text>{formatCurrency(data.tax)}</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.totalRow}>
            <Text style={[styles.totalLabel, { fontSize: 14 }]}>Total:</Text>
            <Text style={[styles.totalValue, { fontSize: 14 }]}>
              {formatCurrency(data.total)}
            </Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.section}>
          <View style={styles.totalRow}>
            <Text>Cash Received:</Text>
            <Text>{formatCurrency(data.payment_received)}</Text>
          </View>
          <View style={[styles.totalRow, { marginTop: 8 }]}>
            <Text style={[styles.totalLabel, styles.change]}>Change:</Text>
            <Text style={[styles.totalValue, styles.change]}>
              {formatCurrency(data.change_amount)}
            </Text>
          </View>
        </View>

        <View style={styles.footer}>
          <Text>Please come again!</Text>
        </View>
      </Page>
    </Document>
  );
}
