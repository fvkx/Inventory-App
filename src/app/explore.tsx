import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getItems, addItem, deleteItem, Item } from '@/db';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useFocusEffect } from 'expo-router';
import * as Updates from 'expo-updates';

export default function InventoryManagementScreen() {
  const [items, setItems] = useState<Item[]>([]);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'add' | 'list' | 'system'>('list');
  const [isCheckingUpdates, setIsCheckingUpdates] = useState(false);

  const loadItems = useCallback(() => {
    const data = getItems();
    setItems(data);
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadItems();
    }, [loadItems])
  );

  const handleCheckForUpdates = async () => {
    if (__DEV__) {
      Alert.alert('Update Check', 'Updates are not available in development mode.');
      return;
    }

    setIsCheckingUpdates(true);
    try {
      const update = await Updates.checkForUpdateAsync();
      if (update.isAvailable) {
        Alert.alert(
          'Update Available',
          'A new version of the app is available. Download now?',
          [
            { text: 'Later', style: 'cancel' },
            {
              text: 'Update',
              onPress: async () => {
                await Updates.fetchUpdateAsync();
                await Updates.reloadAsync();
              },
            },
          ]
        );
      } else {
        Alert.alert('Up to Date', 'You are running the latest version of the app.');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to check for updates: ' + (error as Error).message);
    } finally {
      setIsCheckingUpdates(false);
    }
  };

  const handleAddItem = () => {
    if (!name || !price) {
      Alert.alert('Error', 'Please enter name and price');
      return;
    }
    const priceNum = parseFloat(price);
    if (isNaN(priceNum)) {
      Alert.alert('Error', 'Price must be a number');
      return;
    }
    addItem(name, priceNum);
    setName('');
    setPrice('');
    loadItems();
    Alert.alert('Success', 'Item added to inventory');
  };

  const handleDeleteItem = (id: number) => {
    Alert.alert('Delete Item', 'Are you sure you want to delete this item from inventory?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteItem(id);
          loadItems();
        },
      },
    ]);
  };

  const filteredItems = items.filter((item) =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <SafeAreaView style={styles.container}>
      <ThemedView style={styles.header}>
        <ThemedText type="subtitle">Inventory</ThemedText>
      </ThemedView>

      <View style={styles.subNavBar}>
        <TouchableOpacity
          style={[styles.navItem, activeTab === 'list' && styles.navItemActive]}
          onPress={() => setActiveTab('list')}
        >
          <Text style={[styles.navText, activeTab === 'list' && styles.navTextActive]}>Master List</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.navItem, activeTab === 'add' && styles.navItemActive]}
          onPress={() => setActiveTab('add')}
        >
          <Text style={[styles.navText, activeTab === 'add' && styles.navTextActive]}>Add Item</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.navItem, activeTab === 'system' && styles.navItemActive]}
          onPress={() => setActiveTab('system')}
        >
          <Text style={[styles.navText, activeTab === 'system' && styles.navTextActive]}>System</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollContent}>
        {activeTab === 'add' ? (
          <View style={styles.section}>
            <ThemedText type="default" style={styles.sectionTitle}>Add New Item</ThemedText>
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="Item Name"
                value={name}
                onChangeText={setName}
              />
              <TextInput
                style={styles.input}
                placeholder="Price (e.g. 10.99)"
                value={price}
                onChangeText={setPrice}
                keyboardType="numeric"
              />
              <TouchableOpacity style={styles.addButton} onPress={handleAddItem}>
                <Text style={styles.buttonText}>Save to Database</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : activeTab === 'list' ? (
          <View style={styles.section}>
            <ThemedText type="default" style={styles.sectionTitle}>Master Inventory List</ThemedText>
            <TextInput
              style={styles.searchInput}
              placeholder="Search master inventory..."
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {filteredItems.length === 0 ? (
              <Text style={styles.emptyText}>
                {searchQuery ? 'No matching items found.' : 'No items in inventory.'}
              </Text>
            ) : (
              filteredItems.map((item) => (
                <View key={item.id} style={styles.itemRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemName}>{item.name}</Text>
                    <Text style={styles.itemPrice}>${item.price.toFixed(2)}</Text>
                  </View>
                  <TouchableOpacity
                    style={styles.deleteBtn}
                    onPress={() => handleDeleteItem(item.id)}
                  >
                    <Text style={styles.buttonText}>Delete</Text>
                  </TouchableOpacity>
                </View>
              ))
            )}
          </View>
        ) : (
          <View style={styles.section}>
            <ThemedText type="default" style={styles.sectionTitle}>System Settings</ThemedText>
            <View style={styles.systemCard}>
              <ThemedText type="smallBold">App Updates</ThemedText>
              <ThemedText type="small" style={{ marginBottom: 10 }}>
                Check if there is a newer version of the app available.
              </ThemedText>
              <TouchableOpacity
                style={[styles.systemButton, isCheckingUpdates && { opacity: 0.7 }]}
                onPress={handleCheckForUpdates}
                disabled={isCheckingUpdates}
              >
                {isCheckingUpdates ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <Text style={styles.buttonText}>Check for Updates</Text>
                )}
              </TouchableOpacity>
            </View>
            <View style={[styles.systemCard, { marginTop: 15 }]}>
              <ThemedText type="smallBold">About</ThemedText>
              <ThemedText type="small">Version: 1.0.0</ThemedText>
              <ThemedText type="small">Database: SQLite</ThemedText>
            </View>
          </View>
        )}
      </ScrollView>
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
  scrollContent: {
    flex: 1,
    padding: Spacing.three,
  },
  section: {
    marginBottom: Spacing.five,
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
    marginBottom: 15,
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
  systemCard: {
    padding: 15,
    borderRadius: 8,
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#eee',
  },
  systemButton: {
    backgroundColor: '#007bff',
    padding: 12,
    borderRadius: 5,
    alignItems: 'center',
  },
  inputContainer: {
    gap: Spacing.two,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 12,
    borderRadius: 5,
    fontSize: 16,
  },
  addButton: {
    backgroundColor: '#28a745',
    padding: 15,
    borderRadius: 5,
    alignItems: 'center',
    marginTop: 5,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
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
  deleteBtn: {
    backgroundColor: '#dc3545',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 5,
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    marginTop: 10,
  },
});
