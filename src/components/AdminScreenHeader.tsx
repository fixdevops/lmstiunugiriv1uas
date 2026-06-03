import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const PRIMARY = '#10B981';

type Props = {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  right?: React.ReactNode;
  /** Header putih (layar nested lama) */
  variant?: 'green' | 'white';
};

/** Header standar admin & dosen — teks kiri, hijau #10B981 */
const AdminScreenHeader = ({ title, subtitle, onBack, right, variant = 'green' }: Props) => {
  const isGreen = variant === 'green';
  const iconColor = isGreen ? '#FFF' : '#0F172A';
  const titleColor = isGreen ? '#FFF' : '#0F172A';
  const subColor = isGreen ? 'rgba(255,255,255,0.85)' : '#64748B';

  return (
    <View style={[styles.header, !isGreen && styles.headerWhite]}>
      {onBack ? (
        <TouchableOpacity
          style={styles.backBtn}
          onPress={onBack}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons
            name={isGreen ? 'arrow-back' : 'arrow-back-outline'}
            size={isGreen ? 24 : 22}
            color={iconColor}
          />
        </TouchableOpacity>
      ) : null}
      <View style={[styles.headerText, !onBack && styles.headerTextFlush]}>
        <Text style={[styles.headerTitle, { color: titleColor }]} numberOfLines={2}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={[styles.headerSub, { color: subColor }]} numberOfLines={1}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {right ? <View style={styles.headerRight}>{right}</View> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: PRIMARY,
    paddingTop: Platform.OS === 'ios' ? 56 : 44,
    paddingBottom: 16,
    paddingHorizontal: 20,
  },
  headerWhite: {
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  backBtn: { marginRight: 4 },
  headerText: {
    flex: 1,
    alignItems: 'flex-start',
    justifyContent: 'center',
    paddingLeft: 8,
  },
  headerTextFlush: {
    paddingLeft: 0,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'left',
  },
  headerSub: {
    fontSize: 12,
    marginTop: 2,
    fontWeight: '500',
    textAlign: 'left',
  },
  headerRight: {
    marginLeft: 8,
    flexShrink: 0,
  },
});

export default AdminScreenHeader;
