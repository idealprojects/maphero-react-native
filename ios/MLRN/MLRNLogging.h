#ifndef MLRNLogging_h
#define MLRNLogging_h

#import <Foundation/Foundation.h>
#import <React/RCTEventEmitter.h>


@class MHLoggingConfiguration;

@interface MLRNLogging : RCTEventEmitter <RCTBridgeModule>

@property (nonatomic, nonnull) MHLoggingConfiguration*  loggingConfiguration;

- (void)setLoggingLevel:(nonnull NSString*) logLevel;

/// A Live Tracking project a map could not read, as the `LiveTrackingError` event. Dropped when
/// nothing in JS is listening.
+ (void)sendLiveTrackingError:(nonnull NSDictionary *)body;

@end

#endif /* MLRNLogging_h */
