import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  useColorScheme,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getItems, Item } from '@/db';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useFocusEffect } from 'expo-router';

interface CartItem extends Item {
  quantity: number;
}

export default function CashierScreen() {
  const [items, setItems] = useState<Item[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'catalog' | 'sale'>('catalog');
  const colorScheme = useColorScheme();

  const loadItems = useCallback(() => {
    const data = getItems();
    setItems(data);
  }, []);

  // Reload items when screen comes into focus
  useFocusEffect(
    useCallback(() => {
      loadItems();
    }, [loadItems])
  );

  const addToCart = (item: Item) => {
    setCart((prevCart) => {
      const existing = prevCart.find((i) => i.id === item.id);
      if (existing) {
        return prevCart.map((i) =>
          i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prevCart, { ...item, quantity: 1 }];
    });
  };

  const removeFromCart = (id: number) => {
    setCart((prevCart) => {
      const existing = prevCart.find((i) => i.id === id);
      if (existing && existing.quantity > 1) {
        return prevCart.map((i) =>
          i.id === id ? { ...i, quantity: i.quantity - 1 } : i
        );
      }
      return prevCart.filter((i) => i.id !== id);
    });
  };

  const clearCart = () => setCart([]);

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const filteredItems = items.filter((item) =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const cartTotalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <SafeAreaView style={styles.container}>
      <ThemedView style={styles.header}>
        <ThemedText type="subtitle">Cashier Counter</ThemedText>
      </ThemedView>

      <View style={styles.subNavBar}>
        <TouchableOpacity
          style={[styles.navItem, activeTab === 'catalog' && styles.navItemActive]}
          onPress={() => setActiveTab('catalog')}
        >
          <Text style={[styles.navText, activeTab === 'catalog' && styles.navTextActive]}>Select Items</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.navItem, activeTab === 'sale' && styles.navItemActive]}
          onPress={() => setActiveTab('sale')}
        >
          <View style={styles.navWithBadge}>
            <Text style={[styles.navText, activeTab === 'sale' && styles.navTextActive]}>Current Sale</Text>
            {cartTotalItems > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{cartTotalItems}</Text>
              </View>
            )}
          </View>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollContent}>
        {activeTab === 'catalog' ? (
          <View style={styles.section}>
            <ThemedText type="default" style={styles.sectionTitle}>Available Catalog</ThemedText>
            <TextInput
              style={styles.searchInput}
              placeholder="Search items to add..."
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {filteredItems.length === 0 ? (
              <Text style={styles.emptyText}>
                {searchQuery ? 'No items match your search.' : 'No items available. Go to Inventory to add some!'}
              </Text>
            ) : (
              filteredItems.map((item) => (
                <View key={item.id} style={styles.itemRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemName}>{item.name}</Text>
                    <Text style={styles.itemPrice}>${item.price.toFixed(2)}</Text>
                  </View>
                  <TouchableOpacity
                    style={styles.addBtn}
                    onPress={() => addToCart(item)}
                  >
                    <Text style={styles.buttonText}>Add to Sale</Text>
                  </TouchableOpacity>
                </View>
              ))
            )}
          </View>
        ) : (
          <View style={[styles.section, styles.cartSection]}>
            <ThemedText type="default" style={styles.sectionTitle}>Items in Cart</ThemedText>
            {cart.length === 0 ? (
              <Text style={styles.emptyText}>Cart is empty.</Text>
            ) : (
              cart.map((item) => (
                <View key={item.id} style={styles.cartRow}>
                  <Text style={styles.cartItemName}>
                    {item.name} x{item.quantity}
                  </Text>
                  <Text style={styles.cartItemTotal}>
                    ${(item.price * item.quantity).toFixed(2)}
                  </Text>
                  <TouchableOpacity
                    style={styles.removeBtn}
                    onPress={() => removeFromCart(item.id)}
                  >
                    <Text style={styles.removeBtnText}>-</Text>
                  </TouchableOpacity>
                </View>
              ))
            )}
          </View>
        )}
      </ScrollView>

      <ThemedView style={styles.footer}>
        <View style={styles.totalContainer}>
          <ThemedText style={styles.totalLabel}>Total:</ThemedText>
          <Text style={styles.totalValue}>${total.toFixed(2)}</Text>
        </View>
        <TouchableOpacity style={styles.clearButton} onPress={clearCart}>
          <Text style={styles.buttonText}>Clear Sale</Text>
        </TouchableOpacity>
      </ThemedView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: Spacing.four,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  subNavBar: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  navItem: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  navItemActive: {
    borderBottomColor: '#007bff',
  },
  navText: {
    fontWeight: '600',
    color: '#666',
  },
  navTextActive: {
    color: '#007bff',
  },
  navWithBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  badge: {
    backgroundColor: '#007bff',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  badgeText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  scrollContent: {
    flex: 1,
    padding: Spacing.three,
  },
  section: {
    marginBottom: Spacing.four,
    backgroundColor: '#fff',
    padding: Spacing.three,
    borderRadius: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  sectionTitle: {
    fontWeight: 'bold',
    marginBottom: 10,
    fontSize: 18,
  },
  searchInput: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    borderRadius: 8,
    marginBottom: 15,
    backgroundColor: '#f9f9f9',
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  itemName: {
    fontSize: 16,
    fontWeight: '600',
  },
  itemPrice: {
    color: '#666',
  },
  addBtn: {
    backgroundColor: '#007bff',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 5,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    marginTop: 10,
    padding: 10,
  },
  cartSection: {
    backgroundColor: '#f8f9fa',
  },
  cartRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
  },
  cartItemName: {
    flex: 2,
    fontSize: 15,
  },
  cartItemTotal: {
    flex: 1,
    textAlign: 'right',
    fontWeight: 'bold',
    marginRight: 10,
  },
  removeBtn: {
    backgroundColor: '#dc3545',
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 18,
    lineHeight: 18,
  },
  footer: {
    padding: Spacing.four,
    borderTopWidth: 1,
    borderTopColor: '#ddd',
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.three,
  },
  totalLabel: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  totalValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#28a745',
  },
  clearButton: {
    backgroundColor: '#6c757d',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
});
