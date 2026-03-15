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
} from 'react-native';
import apiService from '../services/api';
import { useNavigation } from '@react-navigation/native';
import { AuthContext } from '../navigation/AppNavigator';

interface Admission {
  admissionId: number;
  patientId: number;
  patientName?: string;
  wardId: number;
  wardName?: string;
  bedId: number;
  bedNumber?: string;
  admissionDate: string;
  status: string;
}

const AdmissionListItem = React.memo(({ item, onPress }: { item: Admission; onPress: (a: Admission) => void }) => (
  <TouchableOpacity
    style={styles.admissionCard}
    onPress={() => onPress(item)}
  >
    <View style={styles.cardHeader}>
      <Text style={styles.patientName}>
        {item.patientName || `Patient #${item.patientId}`}
      </Text>
      <Text style={styles.status}>{item.status}</Text>
    </View>
    <View style={styles.cardBody}>
      <Text style={styles.info}>
        Ward: {item.wardName || `Ward #${item.wardId}`}
      </Text>
      <Text style={styles.info}>
        Bed: {item.bedNumber || `Bed #${item.bedId}`}
      </Text>
      <Text style={styles.date}>
        Admitted: {new Date(item.admissionDate).toLocaleDateString()}
      </Text>
    </View>
  </TouchableOpacity>
));

const WardRoundsScreen: React.FC = () => {
  const [admissions, setAdmissions] = useState<Admission[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const navigation = useNavigation();
  const auth = useContext(AuthContext);

  useEffect(() => {
    loadAdmissions();
  }, []);

  const loadAdmissions = async () => {
    try {
      const data = await apiService.getAdmissions({
        status: 'admitted',
        limit: 100,
      });
      const raw = Array.isArray(data) ? data : (data?.data ?? []);
      setAdmissions(
        raw.map((a: any) => ({
          ...a,
          patientName:
            a.patientName ||
            [a.firstName, a.lastName].filter(Boolean).join(' ').trim() ||
            `Patient #${a.patientId ?? ''}`,
        }))
      );
    } catch (error: any) {
      Alert.alert('Error', 'Failed to load admissions');
      console.error(error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadAdmissions();
  };

  const handleAdmissionPress = useCallback((admission: Admission) => {
    navigation.navigate('AdmissionDetail' as never, { admissionId: admission.admissionId } as never);
  }, [navigation]);

  const renderAdmissionItem = useCallback(({ item }: { item: Admission }) => (
    <AdmissionListItem item={item} onPress={handleAdmissionPress} />
  ), [handleAdmissionPress]);

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#0f4c75" />
        <Text style={styles.loadingText}>Loading admissions...</Text>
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
            <Text style={styles.headerTitle}>Ward Rounds</Text>
            <Text style={styles.headerSubtitle}>
              {admissions.length} active admission{admissions.length !== 1 ? 's' : ''}
            </Text>
          </View>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Text style={styles.logoutButtonText}>Log out</Text>
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={admissions}
        renderItem={renderAdmissionItem}
        keyExtractor={(item) => item.admissionId.toString()}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No active admissions found</Text>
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
  listContent: {
    padding: 15,
  },
  admissionCard: {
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
    alignItems: 'center',
    marginBottom: 10,
  },
  patientName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  status: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0f4c75',
    backgroundColor: '#e3f2fd',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  cardBody: {
    marginTop: 5,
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
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
  },
});

export default WardRoundsScreen;
