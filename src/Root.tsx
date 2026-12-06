import React from 'react';
import {Composition} from 'remotion';
import {Demo} from './Demo';
export const Root = () => <Composition id="Demo" component={Demo} width={1080} height={1920} fps={24} durationInFrames={432} />;
