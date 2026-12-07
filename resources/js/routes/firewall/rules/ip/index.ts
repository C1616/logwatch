import {
    queryParams,
    type RouteQueryOptions,
    type RouteDefinition,
    type RouteFormDefinition,
    applyUrlDefaults,
    validateParameters,
} from './../../../../wayfinder';
/**
 * @see \App\Http\Controllers\Projects\FirewallController::store
 * @see app/Http/Controllers/Projects/FirewallController.php:116
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/rules/ip'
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
    url: '/{current_team?}/{project?}/firewall/rules/ip',
} satisfies RouteDefinition<['post']>;

/**
 * @see \App\Http\Controllers\Projects\FirewallController::store
 * @see app/Http/Controllers/Projects/FirewallController.php:116
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/rules/ip'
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
 * @see \App\Http\Controllers\Projects\FirewallController::store
 * @see app/Http/Controllers/Projects/FirewallController.php:116
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/rules/ip'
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
 * @see \App\Http\Controllers\Projects\FirewallController::store
 * @see app/Http/Controllers/Projects/FirewallController.php:116
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/rules/ip'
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
 * @see \App\Http\Controllers\Projects\FirewallController::store
 * @see app/Http/Controllers/Projects/FirewallController.php:116
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/rules/ip'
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
 * @see \App\Http\Controllers\Projects\FirewallController::destroy
 * @see app/Http/Controllers/Projects/FirewallController.php:145
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/rules/ip/{firewall_rule}'
 */
export const destroy = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              firewall_rule: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              firewall_rule: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
});

destroy.definition = {
    methods: ['delete'],
    url: '/{current_team?}/{project?}/firewall/rules/ip/{firewall_rule}',
} satisfies RouteDefinition<['delete']>;

/**
 * @see \App\Http\Controllers\Projects\FirewallController::destroy
 * @see app/Http/Controllers/Projects/FirewallController.php:145
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/rules/ip/{firewall_rule}'
 */
destroy.url = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              firewall_rule: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              firewall_rule: number | { id: number },
          ],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            current_team: args[0],
            project: args[1],
            firewall_rule: args[2],
        };
    }

    args = applyUrlDefaults(args);

    validateParameters(args, ['current_team', 'project']);

    const parsedArgs = {
        current_team:
            (typeof args.current_team === 'object' ? args.current_team.slug : args.current_team) ?? '$currentTeam',
        project: (typeof args.project === 'object' ? args.project.slug : args.project) ?? '$currentTeam',
        firewall_rule: typeof args.firewall_rule === 'object' ? args.firewall_rule.id : args.firewall_rule,
    };

    return (
        destroy.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace('{firewall_rule}', parsedArgs.firewall_rule.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\Projects\FirewallController::destroy
 * @see app/Http/Controllers/Projects/FirewallController.php:145
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/rules/ip/{firewall_rule}'
 */
destroy.delete = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              firewall_rule: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              firewall_rule: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
});

/**
 * @see \App\Http\Controllers\Projects\FirewallController::destroy
 * @see app/Http/Controllers/Projects/FirewallController.php:145
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/rules/ip/{firewall_rule}'
 */
const destroyForm = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              firewall_rule: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              firewall_rule: number | { id: number },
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
 * @see \App\Http\Controllers\Projects\FirewallController::destroy
 * @see app/Http/Controllers/Projects/FirewallController.php:145
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/firewall/rules/ip/{firewall_rule}'
 */
destroyForm.delete = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              firewall_rule: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              firewall_rule: number | { id: number },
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
const ip = {
    store: Object.assign(store, store),
    destroy: Object.assign(destroy, destroy),
};

export default ip;
