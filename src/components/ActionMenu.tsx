// src/components/ActionMenu.tsx — Long-press action sheet via BottomSheet
import React from 'react';
import { View, Pressable, Text, StyleSheet } from 'react-native';
import { colors, fonts, fontSize, spacing } from '@/constants/design';
import { BottomSheet } from '@/components/BottomSheet';

interface ActionItem {
  label: string;
  onPress: () => void;
  destructive?: boolean;
}

interface ActionMenuProps {
  visible: boolean;
  onDismiss: () => void;
  actions: ActionItem[];
}

export function ActionMenu({ visible, onDismiss, actions }: ActionMenuProps) {
  return (
    <BottomSheet visible={visible} onDismiss={onDismiss}>
      {actions.map((action, index) => (
        <React.Fragment key={action.label}>
          {index > 0 && <View style={actionMenuStyles.separator} />}
          <Pressable
            style={actionMenuStyles.actionButton}
            onPress={() => {
              action.onPress();
              onDismiss();
            }}
          >
            <Text
              style={[
                actionMenuStyles.actionText,
                action.destructive && actionMenuStyles.destructiveText,
              ]}
            >
              {action.label}
            </Text>
          </Pressable>
        </React.Fragment>
      ))}
    </BottomSheet>
  );
}

export const actionMenuStyles = StyleSheet.create({
  actionButton: {
    paddingVertical: spacing.lg,
    alignItems: 'center',
  },
  actionText: {
    fontFamily: fonts.body,
    fontSize: fontSize.md,
    color: colors.textPrimary,
  },
  destructiveText: {
    color: colors.error,
  },
  separator: {
    height: 1,
    backgroundColor: colors.separator,
  },
});
