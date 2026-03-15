import React, { useState, useEffect, useContext, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Alert,
  TextInput,
} from 'react-native';
import apiService from '../services/api';
import { AuthContext } from '../navigation/AppNavigator';

interface Asset {
  assetId: number;
  assetName: string;
  assetTag: string;
  category: string;
  location: string;
  status: string;
  lastVerified?: string;
}

const AssetListItem = React.memo(({
  item,
  onVerify,
  verifyingId,
}: {
  item: Asset;
  onVerify: (a: Asset) => void;
  verifyingId: number | null;
}) => {
  const isVerifying = verifyingId === item.assetId;
  return (
    <View style={styles.assetCard}>
      <View style={styles.cardHeader}>
        <View>
          <Text style={styles.assetName}>{item.assetName}</Text>
          <Text style={styles.assetTag}>Tag: {item.assetTag}</Text>
        </View>
        <View style={[styles.statusBadge, item.status === 'active' && styles.statusActive]}>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>

      <View style={styles.cardBody}>
        <Text style={styles.info}>Category: {item.category}</Text>
        <Text style={styles.info}>Location: {item.location}</Text>
        {item.lastVerified && (
          <Text style={styles.date}>
            Last Verified: {new Date(item.lastVerified).toLocaleDateString()}
          </Text>
        )}
      </View>

      <TouchableOpacity
        style={[styles.verifyButton, isVerifying && styles.verifyButtonDisabled]}
        onPress={() => onVerify(item)}
        disabled={isVerifying}
      >
        {isVerifying ? (
          <ActivityIndicator color="#fff" size="small" />
        ) : (
          <Text style={styles.verifyButtonText}>Verify Asset</Text>
        )}
      </TouchableOpacity>
    </View>
  );
});

const AssetVerificationScreen: React.FC = () => {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [verifying, setVerifying] = useState<number | null>(null);
  const auth = useContext(AuthContext);

  useEffect(() => {
    loadAssets();
  }, []);

  const loadAssets = async () => {
    try {
      const data = await apiService.getCriticalAssets();
      setAssets(Array.isArray(data) ? data : []);
    } catch (error: any) {
      Alert.alert('Error', 'Failed to load assets');
      console.error(error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadAssets();
  };

  const handleVerifyAsset = useCallback(async (asset: Asset) => {
    setVerifying(asset.assetId);
    try {
      await apiService.verifyAsset(asset.assetId.toString(), {
        verified: true,
        verifiedAt: new Date().toISOString(),
        notes: 'Verified via mobile app',
      });

      Alert.alert('Success', `Asset ${asset.assetName} verified successfully`);
      loadAssets(); // Refresh list
    } catch (error: any) {
      Alert.alert('Error', 'Failed to verify asset');
      console.error(error);
    } finally {
      setVerifying(null);
    }
  }, []);

  const filteredAssets = assets.filter((asset) =>
    asset.assetName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    asset.assetTag.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderAssetItem = useCallback(({ item }: { item: Asset }) => (
    <AssetListItem item={item} onVerify={handleVerifyAsset} verifyingId={verifying} />
  ), [handleVerifyAsset, verifying]);

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#0f4c75" />
        <Text style={styles.loadingText}>Loading assets...</Text>
      </View>
    );
  }

  const handleLogout = () => {
    Alert.alert(
      'Log out',
      'Are you sure you want to log out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Log out', style: 'destructive', onPress: () => auth?.logout() },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.headerTitle}>Asset Verification</Text>
            <Text style={styles.headerSubtitle}>
              {assets.length} critical asset{assets.length !== 1 ? 's' : ''}
            </Text>
          </View>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Text style={styles.logoutButtonText}>Log out</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search assets..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <FlatList
        data={filteredAssets}
        renderItem={renderAssetItem}
        keyExtractor={(item) => item.assetId.toString()}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>
              {searchQuery ? 'No assets found matching your search' : 'No critical assets found'}
            </Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 10,
    color: '#666',
  },
  header: {
    backgroundColor: '#0f4c75',
    padding: 20,
    paddingTop: 50,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.9,
    marginTop: 4,
  },
  logoutButton: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  logoutButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  searchContainer: {
    padding: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  searchInput: {
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  listContent: {
    padding: 15,
  },
  assetCard: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  assetName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  assetTag: {
    fontSize: 12,
    color: '#999',
  },
  statusBadge: {
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusActive: {
    backgroundColor: '#e8f5e9',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
  },
  cardBody: {
    marginTop: 10,
    marginBottom: 15,
  },
  info: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  date: {
    fontSize: 12,
    color: '#999',
    marginTop: 5,
  },
  verifyButton: {
    backgroundColor: '#0f4c75',
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    marginTop: 10,
  },
  verifyButtonDisabled: {
    opacity: 0.6,
  },
  verifyButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
  },
});

export default AssetVerificationScreen;
