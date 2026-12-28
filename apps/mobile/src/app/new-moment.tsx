import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { KeyboardAvoidingView, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { colors } from "@/constants/theme";

export default function NewMomentScreen() {
  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView style={styles.fill} behavior="padding">
        <View style={styles.topBar}>
          <Pressable
            style={styles.close}
            accessibilityRole="button"
            accessibilityLabel="Close"
            onPress={() => router.back()}
          >
            <SymbolView
              name={{ android: "close", web: "close" }}
              size={22}
              tintColor={colors.ink}
            />
          </Pressable>
          <Text style={styles.heading}>New moment</Text>
          <Pressable style={styles.save} accessibilityRole="button">
            <Text style={styles.saveText}>Save</Text>
          </Pressable>
        </View>

        <TextInput
          style={styles.input}
          multiline
          autoFocus
          accessibilityLabel="Moment text"
          placeholder="What's on your mind?"
          placeholderTextColor={colors.muted}
          selectionColor={colors.accent}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  fill: {
    flex: 1,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  close: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  heading: {
    fontSize: 17,
    fontWeight: "700",
    color: colors.ink,
  },
  save: {
    height: 44,
    paddingHorizontal: 20,
    borderRadius: 22,
    backgroundColor: colors.accent,
    justifyContent: "center",
  },
  saveText: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.surface,
  },
  input: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
    fontSize: 17,
    lineHeight: 26,
    color: colors.ink,
    textAlignVertical: "top",
  },
});
