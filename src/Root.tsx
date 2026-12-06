import React from 'react';
import {Composition} from 'remotion';
import {Demo} from './Demo';
import {CharacterDemo} from './CharacterDemo';
export const Root = () => <>
  <Composition id="Demo" component={Demo} width={1080} height={1920} fps={24} durationInFrames={714} />
  <Composition id="Character" component={CharacterDemo} width={1080} height={1920} fps={24} durationInFrames={714} />
</>;
