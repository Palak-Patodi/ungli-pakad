import { NativeTabs } from 'expo-router/native-tabs';

import { Brand } from '@/constants/brand';

export default function AppTabs() {
  return (
    <NativeTabs
      backgroundColor={Brand.cream}
      indicatorColor={Brand.saffron}
      labelStyle={{ selected: { color: Brand.indigo }, default: { color: '#4A5178' } }}>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Guide</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          src={require('@/assets/images/tabIcons/home.png')}
          renderingMode="template"
        />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="parivar">
        <NativeTabs.Trigger.Label>Family</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          src={require('@/assets/images/tabIcons/explore.png')}
          renderingMode="template"
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}