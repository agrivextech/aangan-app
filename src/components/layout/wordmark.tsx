import { Image, StyleSheet, View } from 'react-native';
import { Txt } from '@/components/ui/txt';
import { fileUrl } from '@/lib/api/config';
import { useProduct, useProductName } from '@/lib/product/product-state';
import { radius, space } from '@/theme/tokens';

/** The product's logo on a white ground, or its name where there is none. */
export function Wordmark() {
  const { logoUrl } = useProduct();
  const name = useProductName();
  if (!logoUrl)
    return (
      <Txt size="display" weight="semibold" tone="onBrand">
        {name}
      </Txt>
    );
  return (
    <View style={styles.ground}>
      <Image
        source={{ uri: fileUrl(logoUrl) }}
        accessibilityLabel={name}
        resizeMode="contain"
        style={styles.logo}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  ground: {
    alignSelf: 'flex-start',
    backgroundColor: '#ffffff',
    borderRadius: radius.md,
    padding: space(2),
  },
  logo: { width: 200, height: 50 },
});
