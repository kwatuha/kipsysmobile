import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import apiService from '../services/api';

interface RouteParams {
  admissionId: number;
}

const AdmissionDetailScreen: React.FC<{ route: { params: RouteParams } }> = ({ route }) => {
  const { admissionId } = route.params;
  const [admission, setAdmission] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [recordingVitals, setRecordingVitals] = useState(false);

  // Vitals form state
  const [temperature, setTemperature] = useState('');
  const [bloodPressure, setBloodPressure] = useState('');
  const [pulse, setPulse] = useState('');
  const [respiratoryRate, setRespiratoryRate] = useState('');
  const [oxygenSaturation, setOxygenSaturation] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    loadAdmission();
  }, [admissionId]);

  const loadAdmission = async () => {
    try {
      const data = await apiService.getAdmission(admissionId.toString());
      setAdmission(data);
    } catch (error: any) {
      Alert.alert('Error', 'Failed to load admission details');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleRecordVitals = async () => {
    if (!temperature && !bloodPressure && !pulse) {
      Alert.alert('Error', 'Please enter at least one vital sign');
      return;
    }

    setRecordingVitals(true);
    try {
      await apiService.recordVitals(admissionId.toString(), {
        temperature: temperature ? parseFloat(temperature) : null,
        bloodPressure,
        pulse: pulse ? parseInt(pulse) : null,
        respiratoryRate: respiratoryRate ? parseInt(respiratoryRate) : null,
        oxygenSaturation: oxygenSaturation ? parseFloat(oxygenSaturation) : null,
        notes,
        recordedAt: new Date().toISOString(),
      });

      Alert.alert('Success', 'Vitals recorded successfully');
      // Clear form
      setTemperature('');
      setBloodPressure('');
      setPulse('');
      setRespiratoryRate('');
      setOxygenSaturation('');
      setNotes('');
    } catch (error: any) {
      Alert.alert('Error', 'Failed to record vitals');
      console.error(error);
    } finally {
      setRecordingVitals(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#0f4c75" />
      </View>
    );
  }

  if (!admission) {
    return (
      <View style={styles.centerContainer}>
        <Text>Admission not found</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Patient Details</Text>
        <Text style={styles.patientName}>
          {admission.patientName || `Patient #${admission.patientId}`}
        </Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Admission Information</Text>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Ward:</Text>
          <Text style={styles.infoValue}>
            {admission.wardName || `Ward #${admission.wardId}`}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Bed:</Text>
          <Text style={styles.infoValue}>
            {admission.bedNumber || `Bed #${admission.bedId}`}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Admission Date:</Text>
          <Text style={styles.infoValue}>
            {new Date(admission.admissionDate).toLocaleDateString()}
          </Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.infoLabel}>Status:</Text>
          <Text style={styles.infoValue}>{admission.status}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Record Vitals</Text>

        <TextInput
          style={styles.input}
          placeholder="Temperature (°C)"
          value={temperature}
          onChangeText={setTemperature}
          keyboardType="decimal-pad"
        />

        <TextInput
          style={styles.input}
          placeholder="Blood Pressure (e.g., 120/80)"
          value={bloodPressure}
          onChangeText={setBloodPressure}
        />

        <TextInput
          style={styles.input}
          placeholder="Pulse (bpm)"
          value={pulse}
          onChangeText={setPulse}
          keyboardType="number-pad"
        />

        <TextInput
          style={styles.input}
          placeholder="Respiratory Rate"
          value={respiratoryRate}
          onChangeText={setRespiratoryRate}
          keyboardType="number-pad"
        />

        <TextInput
          style={styles.input}
          placeholder="Oxygen Saturation (%)"
          value={oxygenSaturation}
          onChangeText={setOxygenSaturation}
          keyboardType="decimal-pad"
        />

        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Notes"
          value={notes}
          onChangeText={setNotes}
          multiline
          numberOfLines={4}
        />

        <TouchableOpacity
          style={[styles.button, recordingVitals && styles.buttonDisabled]}
          onPress={handleRecordVitals}
          disabled={recordingVitals}
        >
          {recordingVitals ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Record Vitals</Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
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
  header: {
    backgroundColor: '#0f4c75',
    padding: 20,
    paddingTop: 50,
  },
  headerTitle: {
    fontSize: 16,
    color: '#fff',
    opacity: 0.9,
  },
  patientName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginTop: 5,
  },
  section: {
    backgroundColor: '#fff',
    margin: 15,
    padding: 15,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginBottom: 15,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  infoLabel: {
    fontSize: 14,
    color: '#666',
  },
  infoValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  input: {
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  button: {
    backgroundColor: '#0f4c75',
    borderRadius: 8,
    padding: 15,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default AdmissionDetailScreen;
