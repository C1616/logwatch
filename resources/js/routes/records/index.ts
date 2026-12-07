import {
    queryParams,
    type RouteQueryOptions,
    type RouteDefinition,
    type RouteFormDefinition,
    applyUrlDefaults,
    validateParameters,
} from './../../wayfinder';
/**
 * @see \App\Http\Controllers\Projects\RecordController::show
 * @see app/Http/Controllers/Projects/RecordController.php:268
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/records/{record}'
 */
export const show = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              record: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              record: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
});

show.definition = {
    methods: ['get', 'head'],
    url: '/{current_team?}/{project?}/records/{record}',
} satisfies RouteDefinition<['get', 'head']>;

/**
 * @see \App\Http\Controllers\Projects\RecordController::show
 * @see app/Http/Controllers/Projects/RecordController.php:268
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/records/{record}'
 */
show.url = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              record: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              record: number | { id: number },
          ],
    options?: RouteQueryOptions,
) => {
    if (Array.isArray(args)) {
        args = {
            current_team: args[0],
            project: args[1],
            record: args[2],
        };
    }

    args = applyUrlDefaults(args);

    validateParameters(args, ['current_team', 'project']);

    const parsedArgs = {
        current_team:
            (typeof args.current_team === 'object' ? args.current_team.slug : args.current_team) ?? '$currentTeam',
        project: (typeof args.project === 'object' ? args.project.slug : args.project) ?? '$currentTeam',
        record: typeof args.record === 'object' ? args.record.id : args.record,
    };

    return (
        show.definition.url
            .replace('{current_team?}', parsedArgs.current_team?.toString() ?? '')
            .replace('{project?}', parsedArgs.project?.toString() ?? '')
            .replace('{record}', parsedArgs.record.toString())
            .replace(/\/+$/, '') + queryParams(options)
    );
};

/**
 * @see \App\Http\Controllers\Projects\RecordController::show
 * @see app/Http/Controllers/Projects/RecordController.php:268
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/records/{record}'
 */
show.get = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              record: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              record: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'get'> => ({
    url: show.url(args, options),
    method: 'get',
});
/**
 * @see \App\Http\Controllers\Projects\RecordController::show
 * @see app/Http/Controllers/Projects/RecordController.php:268
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/records/{record}'
 */
show.head = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              record: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              record: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteDefinition<'head'> => ({
    url: show.url(args, options),
    method: 'head',
});

/**
 * @see \App\Http\Controllers\Projects\RecordController::show
 * @see app/Http/Controllers/Projects/RecordController.php:268
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/records/{record}'
 */
const showForm = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              record: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              record: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
});

/**
 * @see \App\Http\Controllers\Projects\RecordController::show
 * @see app/Http/Controllers/Projects/RecordController.php:268
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/records/{record}'
 */
showForm.get = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              record: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              record: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: show.url(args, options),
    method: 'get',
});
/**
 * @see \App\Http\Controllers\Projects\RecordController::show
 * @see app/Http/Controllers/Projects/RecordController.php:268
 * @param current_team - Default: '$currentTeam'
 * @param project - Default: '$currentTeam'
 * @route '/{current_team?}/{project?}/records/{record}'
 */
showForm.head = (
    args:
        | {
              current_team?: string | { slug: string };
              project?: string | { slug: string };
              record: number | { id: number };
          }
        | [
              current_team: string | { slug: string },
              project: string | { slug: string },
              record: number | { id: number },
          ],
    options?: RouteQueryOptions,
): RouteFormDefinition<'get'> => ({
    action: show.url(args, {
        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
            _method: 'HEAD',
            ...(options?.query ?? options?.mergeQuery),
        },
    }),
    method: 'get',
});

show.form = showForm;
const records = {
    show: Object.assign(show, show),
};

export default records;
