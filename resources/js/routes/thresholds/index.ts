import {
    queryParams,
    type RouteQueryOptions,
    type RouteDefinition,
    type RouteFormDefinition,
    applyUrlDefaults,
    validateParameters,
} from './../../wayfinder';
/**
 * @see \App\Http\Controllers\Projects\ThresholdController::store
 * @see app/Http/Controllers/Projects/ThresholdController.php:13
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/thresholds'
 */
export const store = (
    args?:
        | { current_team?: string | { slug: string }; project?: string | { slug: string } }
        | [current_team: string | { slug: string }, project: string | { slug: string }],
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
});

store.definition = {
    methods: ['post'],
    url: '/{current_team?}/{project?}/thresholds',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\Projects\ThresholdController::store
 * @see app/Http/Controllers/Projects/ThresholdController.php:13
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/thresholds'
 */
store.url = (
    args?:
        | { current_team?: string | { slug: string }; project?: string | { slug: string } }
        | [current_team: string | { slug: string }, project: string | { slug: string }],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            current_team: args[0],
            project: args[1],
        };
    }

    args = applyUrlDefaults(args);

    validateParameters(args, ['current_team', 'project']);

    const parsedArgs = {
        current_team:
            (typeof args?.current_team === 'object' ? args.current_team.slug : args?.current_team) ?? '$currentTeam',
        project: (typeof args?.project === 'object' ? args.project.slug : args?.project) ?? '$currentTeam',
    };

    return (
        store.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\Projects\ThresholdController::store
 * @see app/Http/Controllers/Projects/ThresholdController.php:13
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/thresholds'
 */
store.post = (
    args?:
        | { current_team?: string | { slug: string }; project?: string | { slug: string } }
        | [current_team: string | { slug: string }, project: string | { slug: string }],
    options?: RouteQueryOptions,
): RouteDefinition<'post'> => ({
    url: store.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Projects\ThresholdController::store
 * @see app/Http/Controllers/Projects/ThresholdController.php:13
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/thresholds'
 */
const storeForm = (
    args?:
        | { current_team?: string | { slug: string }; project?: string | { slug: string } }
        | [current_team: string | { slug: string }, project: string | { slug: string }],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Projects\ThresholdController::store
 * @see app/Http/Controllers/Projects/ThresholdController.php:13
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/thresholds'
 */
storeForm.post = (
    args?:
        | { current_team?: string | { slug: string }; project?: string | { slug: string } }
        | [current_team: string | { slug: string }, project: string | { slug: string }],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: store.url(args, options),
    method: 'post',
});

store.form = storeForm;
/**
 * @see \App\Http\Controllers\Projects\ThresholdController::destroy
 * @see app/Http/Controllers/Projects/ThresholdController.php:26
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/thresholds/{threshold}'
 */
export const destroy = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              threshold: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              threshold: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
});

destroy.definition = {
    methods: ['delete'],
    url: '/{current_team?}/{project?}/thresholds/{threshold}',
} satisfies RouteDefinition<['delete']>;

/**
 * @see \App\Http\Controllers\Projects\ThresholdController::destroy
 * @see app/Http/Controllers/Projects/ThresholdController.php:26
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/thresholds/{threshold}'
 */
destroy.url = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              threshold: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              threshold: number | { id: number },
          ],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            current_team: args[0],
            project: args[1],
            threshold: args[2],
        };
    }

    args = applyUrlDefaults(args);

    validateParameters(args, ['current_team', 'project']);

    const parsedArgs = {
        current_team:
            (typeof args.current_team === 'object' ? args.current_team.slug : args.current_team) ?? '$currentTeam',
        project: (typeof args.project === 'object' ? args.project.slug : args.project) ?? '$currentTeam',
        threshold: typeof args.threshold === 'object' ? args.threshold.id : args.threshold,
    };

    return (
        destroy.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace('{threshold}', parsedArgs.threshold.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\Projects\ThresholdController::destroy
 * @see app/Http/Controllers/Projects/ThresholdController.php:26
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/thresholds/{threshold}'
 */
destroy.delete = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              threshold: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              threshold: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
});

/**
 * @see \App\Http\Controllers\Projects\ThresholdController::destroy
 * @see app/Http/Controllers/Projects/ThresholdController.php:26
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/thresholds/{threshold}'
 */
const destroyForm = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              threshold: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              threshold: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery),
        },
    }),
    method: 'post',
});

/**
 * @see \App\Http\Controllers\Projects\ThresholdController::destroy
 * @see app/Http/Controllers/Projects/ThresholdController.php:26
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/thresholds/{threshold}'
 */
destroyForm.delete = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              threshold: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              threshold: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'post'> => ({
    action: destroy.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'DELETE',
            ...(options?.query ?? options?.mergeQuery),
        },
    }),
    method: 'post',
});

destroy.form = destroyForm;
const thresholds = {
    store: Object.assign(store, store),
    destroy: Object.assign(destroy, destroy),
};

export default thresholds;
