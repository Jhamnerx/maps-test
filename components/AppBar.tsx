import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface AppBarProps {
  title: string;
  leftIcon?: string;
  onLeftPress?: () => void;
  rightIcon?: string;
  onRightPress?: () => void;
  secondaryRightIcon?: string;
  onSecondaryRightPress?: () => void;
  rightText?: string;
  onRightTextPress?: () => void;
  rightButtons?: {
    icon: string;
    onPress: () => void;
  }[];
  style?: any;
  titleAlign?: 'left' | 'center';
}

export default function AppBar({
  title,
  leftIcon,
  onLeftPress,
  rightIcon,
  onRightPress,
  secondaryRightIcon,
  onSecondaryRightPress,
  rightText,
  onRightTextPress,
  rightButtons,
  style = {},
  titleAlign = 'center',
}: AppBarProps) {
  return (
    <View
      className="flex-row items-center justify-between  bg-brand-primary px-4 py-3"
      style={style}>
      {leftIcon ? (
        <TouchableOpacity onPress={onLeftPress} className="mr-2 p-1">
          <Ionicons name={leftIcon as any} size={24} color="#ffffff" />
        </TouchableOpacity>
      ) : (
        <View style={{ width: 5, height: 5, marginRight: 8 }} />
      )}

      <Text
        className={`flex-1 text-lg font-bold text-white ${titleAlign === 'left' ? 'ml-1 text-left' : 'text-center'}`}
        numberOfLines={1}>
        {title}
      </Text>

      <View className="flex-row items-center">
        {/* Múltiples botones del lado derecho */}
        {rightButtons ? (
          rightButtons.map((button, index) => (
            <TouchableOpacity key={index} onPress={button.onPress} className="ml-1 p-1">
              <Ionicons name={button.icon as any} size={24} color="#ffffff" />
            </TouchableOpacity>
          ))
        ) : (
          <>
            {secondaryRightIcon && (
              <TouchableOpacity onPress={onSecondaryRightPress} className="mr-1 p-1">
                <Ionicons name={secondaryRightIcon as any} size={24} color="#ffffff" />
              </TouchableOpacity>
            )}

            {rightIcon ? (
              <TouchableOpacity onPress={onRightPress} className="ml-1 p-1">
                <Ionicons name={rightIcon as any} size={24} color="#ffffff" />
              </TouchableOpacity>
            ) : rightText ? (
              <TouchableOpacity onPress={onRightTextPress} className="ml-1 p-1">
                <Text className="font-semibold text-brand-accent">{rightText}</Text>
              </TouchableOpacity>
            ) : !secondaryRightIcon ? (
              <View style={{ width: 32, height: 32, marginLeft: 8 }} />
            ) : null}
          </>
        )}
      </View>
    </View>
  );
}
